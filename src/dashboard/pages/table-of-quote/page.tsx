import React, { type FC, useEffect, useState } from "react";
import { dashboard } from "@wix/dashboard";
import {
  Button,
  Page,
  WixDesignSystemProvider,
  Table,
  Card,
  Text,
  IconButton,
  Tooltip,
  Modal,
  Box,
  Divider,
  Dropdown,
  Input,
} from "@wix/design-system";
import "@wix/design-system/styles.global.css";
import { getQuotes, deleteQuote, updateQuote } from "../../../backend/crud-quotes.web";
import * as Icons from "@wix/wix-ui-icons-common";

const Index: FC = () => {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [showConfirm, setShowConfirm] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState<string | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [remark, setRemark] = useState("");
  const [isSavingRemark, setIsSavingRemark] = useState(false);
  const [isDeletingRemark, setIsDeletingRemark] = useState(false);
  const [isDeletingQuote, setIsDeletingQuote] = useState(false);

  useEffect(() => {
    async function fetchQuotes() {
      try {
        const response = await getQuotes();
        setQuotes(response.items || []);
      } catch (err) {
        console.error("Error fetching quotes:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchQuotes();
  }, []);

  const handleDelete = async (id: string) => {
    setIsDeletingQuote(true);
    try {
      await deleteQuote(id);
      setQuotes((prev) => prev.filter((q) => q._id !== id));
      dashboard.showToast({ message: "Quote deleted", type: "success" });
    } catch (err) {
      dashboard.showToast({ message: "Delete failed", type: "error" });
    } finally {
      setIsDeletingQuote(false);
    }
  };

  const toggleStatus = async (id: string, newStatus: string) => {
    const currentQuote = quotes.find((q) => q._id === id);
    if (!currentQuote) return;

    if (currentQuote.status === "Completed" && newStatus !== "Completed") {
      dashboard.showToast({ message: "Completed status cannot be changed", type: "warning" });
      return;
    }

    setUpdatingIds((prev) => new Set([...prev, id]));
    setQuotes((prev) => prev.map((q) => (q._id === id ? { ...q, status: newStatus } : q)));

    try {
      await updateQuote(id, { status: newStatus, isFavorite: newStatus === "Completed" });
      dashboard.showToast({ message: `Status updated to ${newStatus}`, type: "success" });
    } catch (err: any) {
      setQuotes((prev) => prev.map((q) => (q._id === id ? { ...q, status: currentQuote.status } : q)));
      dashboard.showToast({ message: "Failed to update status", type: "error" });
    } finally {
      setUpdatingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleSaveRemark = async () => {
    if (!selectedQuote || !remark.trim()) {
      dashboard.showToast({ message: "Please enter a remark", type: "error" });
      return;
    }

    setIsSavingRemark(true);
    try {
      await updateQuote(selectedQuote._id, { remark: remark.trim() });
      const response = await getQuotes();
      setQuotes(response.items || []);
      const updatedQuote = response.items.find((q: any) => q._id === selectedQuote._id);
      if (updatedQuote) setSelectedQuote(updatedQuote);
      dashboard.showToast({ message: "Remark saved", type: "success" });
    } catch (err: any) {
      dashboard.showToast({ message: "Failed to save remark", type: "error" });
    } finally {
      setIsSavingRemark(false);
    }
  };

  const handleDeleteRemark = async () => {
    if (!selectedQuote) return;
    setIsDeletingRemark(true);
    try {
      await updateQuote(selectedQuote._id, { remark: "" });
      const response = await getQuotes();
      setQuotes(response.items || []);
      const updatedQuote = response.items.find((q: any) => q._id === selectedQuote._id);
      if (updatedQuote) setSelectedQuote(updatedQuote);
      setRemark("");
      dashboard.showToast({ message: "Remark deleted", type: "success" });
    } catch (err: any) {
      dashboard.showToast({ message: "Failed to delete remark", type: "error" });
    } finally {
      setIsDeletingRemark(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed": return { bg: "#d1fae5", text: "#065f46" };
      case "On Progress": return { bg: "#dbeafe", text: "#1e40af" };
      case "On Hold": return { bg: "#fef3c7", text: "#92400e" };
      default: return { bg: "#f3f4f6", text: "#374151" };
    }
  };

  const StatusCell = ({ row }: { row: any }) => {
    const currentStatus = row.status || "Pending";
    const isUpdating = updatingIds.has(row._id);
    const [showOptions, setShowOptions] = useState(false);
    const isCompleted = currentStatus === "Completed";
    const statuses = ["Pending", "On Hold", "On Progress", "Completed"];
    const colors = getStatusColor(currentStatus);

    return (
      <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
        {isUpdating ? (
          <Text size="small">Updating...</Text>
        ) : (
          <>
            <div
              onClick={(e) => { e.stopPropagation(); if (!isCompleted) setShowOptions(!showOptions); }}
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
                padding: "6px 16px",
                borderRadius: 999,
                fontWeight: "500",
                fontSize: "13px",
                minWidth: "110px",
                textAlign: "center",
                cursor: isCompleted ? "default" : "pointer",
              }}
            >
              {currentStatus} {!isCompleted && "▼"}
            </div>
            {!isCompleted && showOptions && (
              <div style={{ position: "absolute", top: "40px", backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", zIndex: 2000, minWidth: "140px" }}>
                {statuses.map((s) => (
                  <div
                    key={s}
                    onClick={(e) => { e.stopPropagation(); toggleStatus(row._id, s); setShowOptions(false); }}
                    style={{ padding: "10px 16px", cursor: "pointer", fontSize: "13px", backgroundColor: s === currentStatus ? "#f9fafb" : "#fff" }}
                  >
                    {s}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const pending = quotes.filter((q) => !q.status || q.status === "Pending").length;
  const completed = quotes.filter((q) => q.status === "Completed").length;
  const progress = quotes.filter((q) => q.status === "On Progress").length;

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="Quotes Dashboard"
          subtitle="Manage and track all quote requests"
          actionsBar={
            <Box direction="horizontal" gap="SP2">
              <Button onClick={() => dashboard.navigate("5257be90-f601-48c3-ac98-3b6ba51bfb1d")} priority="secondary" prefixIcon={<Icons.SaleChannels />}>Products</Button>
              <Button onClick={() => dashboard.navigate("64dde17a-33f4-436c-96bb-b2ed0c411581")} priority="secondary" prefixIcon={<Icons.Edit />}>Button</Button>
              <Button onClick={() => dashboard.openModal("447ca6ad-c9f6-4f37-835d-d67b7b2f445b")} prefixIcon={<Icons.Settings />}>Settings</Button>
            </Box>
          }
        />
        <Page.Content>
          <Box direction="vertical" gap="SP5" padding="SP5">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              <Box padding="SP4" direction="vertical" gap="SP2" style={{ backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                <Text size="small" secondary>Total Quotes</Text>
                <Text size="medium" weight="bold" style={{ fontSize: "28px" }}>{quotes.length}</Text>
              </Box>
              <Box padding="SP4" direction="vertical" gap="SP2" style={{ backgroundColor: "#fef3c7", borderRadius: "12px", border: "1px solid #fde68a" }}>
                <Text size="small" style={{ color: "#78350f" }}>Pending</Text>
                <Text size="medium" weight="bold" style={{ fontSize: "28px", color: "#92400e" }}>{pending}</Text>
              </Box>
              <Box padding="SP4" direction="vertical" gap="SP2" style={{ backgroundColor: "#dbeafe", borderRadius: "12px", border: "1px solid #bfdbfe" }}>
                <Text size="small" style={{ color: "#1e3a8a" }}>In Progress</Text>
                <Text size="medium" weight="bold" style={{ fontSize: "28px", color: "#1e40af" }}>{progress}</Text>
              </Box>
              <Box padding="SP4" direction="vertical" gap="SP2" style={{ backgroundColor: "#d1fae5", borderRadius: "12px", border: "1px solid #a7f3d0" }}>
                <Text size="small" style={{ color: "#064e3b" }}>Completed</Text>
                <Text size="medium" weight="bold" style={{ fontSize: "28px", color: "#065f46" }}>{completed}</Text>
              </Box>
            </div>

            {loading ? (
              <Card><Box padding="120px" align="center"><Text secondary>Loading quotes...</Text></Box></Card>
            ) : quotes.length === 0 ? (
              <Card><Box padding="SP10" align="center" direction="vertical" gap="SP3"><Icons.Code /><Text weight="bold">No quotes yet</Text><Text size="small" secondary>Quote requests will appear here.</Text></Box></Card>
            ) : (
              <Card>
                <Box padding="SP5" direction="vertical" gap="SP4">
                  <Text size="medium" weight="bold">All Quotes ({quotes.length})</Text>
                  <Divider />
                  <Table
                    data={quotes}
                    onRowClick={(quote) => { setSelectedQuote(quote); setRemark(quote.remark || ""); setShowDetailModal(true); }}
                    columns={[
                      { title: "Customer", render: (row) => (<Box direction="vertical" gap="SP1"><Text weight="bold" style={{ fontSize: "14px" }}>{row.name || "-"}</Text><Text size="tiny" secondary>{row.email || "-"}</Text></Box>), width: "20%" },
                      { title: "Contact", render: (row) => (<Box direction="vertical" gap="SP1"><Text size="small">{row.phone || "-"}</Text><Text size="tiny" secondary>{row.country || "-"}</Text></Box>), width: "15%" },
                      { title: "Product", render: (row) => (<Box direction="vertical" gap="SP1"><Text style={{ fontSize: "14px" }}>{row.productDetails?.name || "-"}</Text><Text size="tiny" secondary>Qty: {row.quantity || "-"}</Text></Box>), width: "25%" },
                      { title: "Price", render: (row) => (<Text weight="bold" style={{ fontSize: "14px", color: "#059669" }}>{row.productDetails?.formattedPrice || "N/A"}</Text>), width: "12%" },
                      { title: "Status", render: (row) => <StatusCell row={row} />, width: "18%" },
                      { title: "", render: (row) => (<div style={{ textAlign: "center" }}><Tooltip content="Delete"><IconButton size="small" priority="secondary" onClick={(e) => { e.stopPropagation(); setQuoteToDelete(row._id); setShowConfirm(true); }}><Icons.DeleteSmall /></IconButton></Tooltip></div>), width: "10%" },
                    ]}
                  />
                </Box>
              </Card>
            )}

           
            {showDetailModal && selectedQuote && (
              <Modal isOpen={showDetailModal} onRequestClose={() => setShowDetailModal(false)} shouldCloseOnOverlayClick screen="desktop">
                <Box direction="vertical" gap="SP4" padding="SP6" style={{ backgroundColor: "#fff", width: "80vw", maxWidth: "1000px", maxHeight: "85vh", overflow: "auto", borderRadius: "12px" }}>
                  <Box direction="horizontal" style={{ justifyContent: "space-between", alignItems: "center" }}>
                    <Text size="medium" weight="bold" style={{ fontSize: "20px" }}>Quote Details</Text>
                    <IconButton size="medium" priority="secondary" onClick={() => setShowDetailModal(false)}><Icons.X /></IconButton>
                  </Box>
                  <Divider />
                  <Box direction="horizontal" gap="SP5" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                    <Box direction="vertical" gap="SP4">
                      <Box padding="SP4" direction="vertical" gap="SP3" style={{ backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
                        <Text weight="bold" style={{ fontSize: "15px" }}>👤 Customer Information</Text>
                        <Box direction="vertical" gap="SP2">
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Name:</Text><Text weight="bold" style={{ fontSize: "14px" }}>{selectedQuote.name || "-"}</Text></Box>
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Email:</Text><Text style={{ fontSize: "14px" }}>{selectedQuote.email || "-"}</Text></Box>
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Phone:</Text><Text style={{ fontSize: "14px" }}>{selectedQuote.phone || "-"}</Text></Box>
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Country:</Text><Text style={{ fontSize: "14px" }}>{selectedQuote.country || "-"}</Text></Box>
                        </Box>
                      </Box>
                      <Box padding="SP4" direction="vertical" gap="SP3" style={{ backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
                        <Text weight="bold" style={{ fontSize: "15px" }}>📦 Product Details</Text>
                        <Box direction="vertical" gap="SP2">
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Product:</Text><Text weight="bold" style={{ fontSize: "14px" }}>{selectedQuote.productDetails?.name || "-"}</Text></Box>
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Price:</Text><Text weight="bold" style={{ fontSize: "14px", color: "#059669" }}>{selectedQuote.productDetails?.formattedPrice || "N/A"}</Text></Box>
                          <Box direction="horizontal" gap="SP3"><Text style={{ color: "#6b7280", minWidth: "80px", fontSize: "14px" }}>Quantity:</Text><Text style={{ fontSize: "14px" }}>{selectedQuote.quantity || "-"}</Text></Box>
                        </Box>
                      </Box>
                      <Box padding="SP4" direction="vertical" gap="SP3" style={{ backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
                        <Text weight="bold" style={{ fontSize: "15px" }}>📊 Status</Text>
                        <Dropdown size="medium" options={[{ id: "Pending", value: "Pending" }, { id: "On Hold", value: "On Hold" }, { id: "On Progress", value: "On Progress" }, { id: "Completed", value: "Completed" }]} selectedId={selectedQuote.status || "Pending"} disabled={selectedQuote.status === "Completed"} onSelect={(option) => { const newStatus = option.id as string; if (selectedQuote.status === "Completed") return; toggleStatus(selectedQuote._id, newStatus); setSelectedQuote({ ...selectedQuote, status: newStatus }); }} />
                      </Box>
                    </Box>
                    <Box direction="vertical" gap="SP4">
                      {selectedQuote.productDetails?.image && (
                        <Box direction="vertical" gap="SP3" style={{ backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb", padding: "16px" }}>
                          <Text weight="bold" style={{ fontSize: "15px" }}>🖼️ Product Image</Text>
                          <Box style={{ backgroundColor: "#fff", borderRadius: "8px", padding: "16px", display: "flex", justifyContent: "center", alignItems: "center" }}>
                            <img src={selectedQuote.productDetails.image} alt={selectedQuote.productDetails.name || "Product"} style={{ width: "100%", height: "auto", maxHeight: "250px", objectFit: "contain", borderRadius: "6px" }} />
                          </Box>
                        </Box>
                      )}
                      {selectedQuote.message && (
                        <Box padding="SP4" direction="vertical" gap="SP3" style={{ backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
                          <Text weight="bold" style={{ fontSize: "15px" }}>💬 Message</Text>
                          <Box style={{ backgroundColor: "#fff", padding: "12px", borderRadius: "6px", maxHeight: "120px", overflow: "auto" }}>
                            <Text style={{ lineHeight: "1.6", fontSize: "14px" }}>{selectedQuote.message}</Text>
                          </Box>
                        </Box>
                      )}
                      <Box padding="SP4" direction="vertical" gap="SP3" style={{ backgroundColor: "#fef3c7", borderRadius: "8px", border: "1px solid #fde68a" }}>
                        <Text weight="bold" style={{ fontSize: "15px" }}>📝 Internal Remarks</Text>
                        {selectedQuote.remark && (
                          <Box style={{ backgroundColor: "#fff", padding: "12px", borderRadius: "6px", marginBottom: "8px" }}>
                            <Box direction="horizontal" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                              <Text style={{ fontSize: "14px", flex: 1, paddingRight: "8px" }}>{selectedQuote.remark}</Text>
                              <IconButton size="tiny" priority="secondary" onClick={handleDeleteRemark} disabled={isDeletingRemark}><Icons.DeleteSmall /></IconButton>
                            </Box>
                          </Box>
                        )}
                        <Input value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Add a remark..." size="medium" />
                        <Button onClick={handleSaveRemark} disabled={!remark.trim() || isSavingRemark} size="small" priority="secondary">{isSavingRemark ? "Saving..." : "Save Remark"}</Button>
                      </Box>
                    </Box>
                  </Box>
                  <Divider />
                  <Box direction="horizontal" gap="SP2" style={{ justifyContent: "flex-end" }}>
                    <Button onClick={() => setShowDetailModal(false)} priority="secondary" size="medium">Close</Button>
                  </Box>
                </Box>
              </Modal>
            )}

       
            {showConfirm && (
              <Modal isOpen={showConfirm} onRequestClose={() => setShowConfirm(false)} shouldCloseOnOverlayClick screen="desktop">
                <Box padding="SP6" direction="vertical" gap="SP4" style={{ backgroundColor: "#fff", borderRadius: "12px", minWidth: "400px" }}>
                  <Text size="medium" weight="bold">Delete Quote</Text>
                  <Text>Are you sure you want to delete this quote? This action cannot be undone.</Text>
                  <Box direction="horizontal" gap="SP2" style={{ justifyContent: "flex-end" }}>
                    <Button priority="secondary" onClick={() => setShowConfirm(false)} disabled={isDeletingQuote}>Cancel</Button>
                    <Button onClick={async () => { if (quoteToDelete) { await handleDelete(quoteToDelete); setShowConfirm(false); setQuoteToDelete(null); } }} disabled={isDeletingQuote}>{isDeletingQuote ? "Deleting..." : "Delete"}</Button>
                  </Box>
                </Box>
              </Modal>
            )}
          </Box>
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default Index;