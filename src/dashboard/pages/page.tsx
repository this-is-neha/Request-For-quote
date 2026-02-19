import React, { type FC, useState, useEffect } from "react";
import { dashboard } from "@wix/dashboard";
import { items } from "@wix/data";
import {
  loadProducts,
  getProductSelections,
  bulkToggleProductSelection,
  toggleProductSelection,
  bulkToggleHideSelection,
  saveProducts,
  getProductStatus,
} from "../../backend/enable.web";
import { appInstances } from "@wix/app-management";
import { Trash, Eye, ExternalLink } from "lucide-react";
import { getQuotes, deleteQuote, updateQuote } from "../../backend/quotes.web";
import "@wix/design-system/styles.global.css";
import "../../index.css";
const CombinedDashboard: FC = () => {
  const [pluginEnabled, setPluginEnabled] = useState(true);
  const PRODUCTS_PER_PAGE = 10;
  const [isLoadingSetup] = useState(false);
  const [activeTab, setActiveTab] = useState<"quotes" | "products">("quotes");
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(true);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [showConfirm, setShowConfirm] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState<string | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [remark, setRemark] = useState("");
  const [isSavingRemark, setIsSavingRemark] = useState(false);
  const [isDeletingRemark, setIsDeletingRemark] = useState(false);
  const [isDeletingQuote, setIsDeletingQuote] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [editedMessage, setEditedMessage] = useState("");
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [selectAllChecked, setSelectAllChecked] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [bulkhide, setBulkHide] = useState(false);
  const [formFieldsSaved, setFormFieldsSaved] = useState(false);
  const [formStylingSaved, setFormStylingSaved] = useState(false);
  const [buttonStylingSaved, setButtonStylingSaved] = useState(false);
  const [placementSaved, setPlacementSaved] = useState(false);
  const [instanceId, setInstanceId] = useState("");
  const [name, setName] = useState("");
  const [productPlacementSaved, setProductPlacementSaved] = useState(false);
  const [productStatus, setProductStatus] = useState<Record<string, boolean>>(
    {},
  );
  const [productSelections, setProductSelections] = useState<
    Record<string, boolean>
  >({});
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productPage, setProductPage] = useState(1);
  useEffect(() => {
    if (activeTab !== "products") return;
    const loadProductData = async () => {
      setLoadingProducts(true);
      try {
        const prods = await loadProducts();
        console.log("proucts ARE", prods);
        setProducts(Array.isArray(prods) ? prods : []);

        const selRes = await getProductSelections();
        if (selRes?.success) {
          setProductSelections(selRes.selections || {});
        }
        const stat = await getProductStatus();
        if (stat?.success) {
          setProductStatus(stat.selections || {});
        }
        const response = await getSite();
        const siteinfo = response?.site;
        const siteName = siteinfo?.siteDisplayName;
        const siteUrl = siteinfo?.url;
        const instanceId = response.instance?.instanceId;
        setName(siteinfo?.url || "Unknown Site");
        setInstanceId(instanceId || "");
        console.log(
          `App installed on: ${siteName} (${siteUrl}) with ID: ${instanceId}`,
        );
        console.log("site info is ", siteinfo);
        console.log("site response is ", response);
      } catch (err) {
        console.error("Failed to load products:", err);
        dashboard.showToast({
          message: "Failed to load products",
          type: "error",
        });
      } finally {
        setLoadingProducts(false);
      }
    };

    loadProductData();
  }, [activeTab]);

  useEffect(() => {
    setFormFieldsSaved(!!localStorage.getItem("formfeildb"));
    setFormStylingSaved(!!localStorage.getItem("formstylingb"));
    setButtonStylingSaved(!!localStorage.getItem("buttonstylingb"));
    setPlacementSaved(!!localStorage.getItem("placeb"));
    setProductPlacementSaved(!!localStorage.getItem("quote_request"));
    console.log("Form fields saved:", localStorage.getItem("formfeildb"));
    console.log("Form styling saved:", localStorage.getItem("formstylingb"));
    console.log(
      "Button styling saved:",
      localStorage.getItem("buttonstylingb"),
    );
    console.log("Placement saved:", localStorage.getItem("placeb"));
    console.log("For products : ", localStorage.getItem("quote_request"));
  }, []);

  console.log("Produts length ", products.length);
  useEffect(() => {
    fetchQuotes();
  }, []);

  const handleBulkHideAction = async (enable: boolean) => {
    if (selectedProducts.length === 0) return;

    setBulkActionLoading(true);

    try {
      const productsPayload = selectedProducts
        .map((productId) => {
          const product = paginatedProducts.find((p) => p._id === productId);
          return product ? { id: product._id, name: product.name } : null;
        })
        .filter((p): p is { id: string; name: string } => p !== null);
      console.log(
        "Bulk hide/unhide:",
        enable,
        productsPayload.length,
        "products",
      );

      const result = await bulkToggleHideSelection({
        products: productsPayload,
        enable,
      });
      console.log("Bulk hide result:", result);
      const statRes = await getProductStatus();
      console.log("New hide status:", statRes);

      if (statRes?.success) {
        setProductStatus(statRes.selections || {});
      }
      const selRes = await getProductSelections();
      if (selRes?.success) {
        setProductSelections(selRes.selections || {});
      }

      dashboard.showToast({
        message: `${productsPayload.length} product(s) ${enable ? "hidden" : "unhidden"}`,
        type: "success",
      });
    } catch (err) {
      console.error("Bulk hide failed:", err);
      dashboard.showToast({ message: "Bulk hide failed", type: "error" });
    } finally {
      setBulkHide(false);
      setSelectedProducts([]);
      setBulkActionLoading(false);
    }
  };

  const handleBulkAction = async (enable: boolean) => {
    if (selectedProducts.length === 0) return;

    setBulkActionLoading(true);

    try {
      const productsPayload = selectedProducts
        .map((id) => {
          const p = paginatedProducts.find((prod) => prod._id === id);
          return p ? { id: p._id, name: p.name } : null;
        })
        .filter((p): p is { id: string; name: string } => p !== null);
      console.log("Sending bulk toggle payload:", {
        enable,
        count: productsPayload.length,
      });

      const result = await bulkToggleProductSelection({
        products: productsPayload,
        enable,
      });
      console.log("Bulk toggle RESPONSE:", result);

      console.log("Fetching fresh selections");
      const selRes = await getProductSelections();
      console.log("→ Selections result:", selRes);

      if (selRes?.success) {
        console.log("→ Setting new selections:", selRes.selections);
        setProductSelections(selRes.selections || {});
      } else {
        console.warn("Selections fetch failed:", selRes);
      }

      const statRes = await getProductStatus();
      console.log("→ Status result:", statRes);
      if (statRes?.success) {
        setProductStatus(statRes.selections || {});
      }

      dashboard.showToast({
        message: `${productsPayload.length} product(s) ${enable ? "enabled" : "disabled"}`,
        type: "success",
      });
    } catch (err) {
      console.error("Bulk action CRASHED:", err);
      dashboard.showToast({ message: "Bulk action failed", type: "error" });
    } finally {
      setShowBulkActionModal(false);
      setSelectedProducts([]);
      setSelectAllChecked(false);
      setBulkActionLoading(false);
    }
  };
  const getSite = async () => {
    console.log("Getting app instance info");
    const response = await appInstances.getAppInstance();
    console.log("app instance response is ", response);
    return response;
  };

  const getProductImageUrl = (
    imageString?: string,
    width = 60,
    height = 60,
  ) => {
    if (!imageString || !imageString.startsWith("wix:image://v1/"))
      return undefined;
    const match = imageString.match(/wix:image:\/\/v1\/([^/]+)\/([^#]+)#/);
    if (!match) return undefined;
    const uploadId = match[1];
    const filename = match[2];
    return `https://static.wixstatic.com/media/${uploadId}/v1/fit/w_${width},h_${height},al_c,q_80/${filename}`;
  };
  const paginatedProducts = products.slice(
    (productPage - 1) * PRODUCTS_PER_PAGE,
    productPage * PRODUCTS_PER_PAGE,
  );
  const totalProductPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

  const fetchQuotes = async () => {
    try {
      const response = await getQuotes();
      setQuotes(response.items || []);
      console.log("Quotes are", response);
    } catch (err) {
      console.error("Error fetching quotes:", err);
    } finally {
      setLoadingQuotes(false);
    }
  };

  const handleDelete = async (id: string) => {
    console.log("Id tobe deleted is ", id);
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
      dashboard.showToast({
        message: "Completed status cannot be changed",
        type: "warning",
      });
      return;
    }

    setUpdatingIds((prev) => new Set([...prev, id]));
    setQuotes((prev) =>
      prev.map((q) => (q._id === id ? { ...q, status: newStatus } : q)),
    );

    try {
      const resposne = await updateQuote(id, {
        status: newStatus,
      });
      console.log("repsoe si ", resposne);
      dashboard.showToast({
        message: `Status updated to ${newStatus}`,
        type: "success",
      });
    } catch (err: any) {
      setQuotes((prev) =>
        prev.map((q) =>
          q._id === id ? { ...q, status: currentQuote.status } : q,
        ),
      );
      dashboard.showToast({
        message: "Failed to update status",
        type: "error",
      });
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
      const updatedQuote = response.items.find(
        (q: any) => q._id === selectedQuote._id,
      );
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
      const updatedQuote = response.items.find(
        (q: any) => q._id === selectedQuote._id,
      );
      if (updatedQuote) setSelectedQuote(updatedQuote);
      setRemark("");
      dashboard.showToast({ message: "Remark deleted", type: "success" });
    } catch (err: any) {
      dashboard.showToast({
        message: "Failed to delete remark",
        type: "error",
      });
    } finally {
      setIsDeletingRemark(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return {
          bg: "bg-emerald-100",
          text: "text-emerald-700",
          border: "border-emerald-200",
        };
      case "On Progress":
        return {
          bg: "bg-blue-100",
          text: "text-blue-700",
          border: "border-blue-200",
        };
      case "On Hold":
        return {
          bg: "bg-amber-100",
          text: "text-amber-700",
          border: "border-amber-200",
        };
      default:
        return {
          bg: "bg-gray-100",
          text: "text-gray-700",
          border: "border-gray-200",
        };
    }
  };

  const StatusDropdown: FC<{ quote: any }> = ({ quote }) => {
    const [isOpen, setIsOpen] = useState(false);
    const currentStatus = quote.status || "Pending";
    const isUpdating = updatingIds.has(quote._id);
    const isCompleted = currentStatus === "Completed";
    const statuses = ["Pending", "On Hold", "On Progress", "Completed"];
    const colors = getStatusColor(currentStatus);

    return (
      <div className="relative">
        {isUpdating ? (
          <div className="text-xs text-gray-500">Updating...</div>
        ) : (
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isCompleted) setIsOpen((prev) => !prev);
              }}
              disabled={isCompleted}
              className={`
        px-4 py-2 rounded-full text-xs font-medium
        ${colors.bg} ${colors.text}
        ${isCompleted ? "cursor-not-allowed " : "cursor-pointer "}
             text-center
      `}
            >
              {currentStatus} {!isCompleted && "▼"}
            </button>

            {!isCompleted && isOpen && (
              <div
                className="absolute top-full  mt-1  bg-white border border-gray-200  rounded-lg shadow-lg z-50  min-w-[140px] py-1 overflow-hidden
      "
              >
                {statuses.map((status) => (
                  <button
                    key={status}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStatus(quote._id, status);
                      setIsOpen(false);
                    }}
                    className={`
              w-full text-left px-4 py-2 text-sm
              hover:bg-gray-50 
              ${status === currentStatus ? "bg-gray-50 font-medium" : ""}
            `}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const pending = quotes.filter(
    (q) => !q.status || q.status === "Pending",
  ).length;
  const completedQuotes = quotes.filter((q) => q.status === "Completed").length;
  const progressQuotes = quotes.filter(
    (q) => q.status === "On Progress",
  ).length;
  const onHold = quotes.filter((q) => q.status === "On Hold").length;

  const filteredQuotes = quotes.filter(
    (q) =>
      searchTerm === "" ||
      q.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.productDetails?.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (isLoadingSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 rounded-full "></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                Request a Quote & Hide Pricing
              </h1>
              <p className="text-slate-600 mt-1 text-sm">
                Request a quote to get customized pricing tailored to your
                needs.
              </p>
            </div>
            <div className="flex items-center gap-4 bg-white rounded-2xl px-6 py-4 shadow-sm border border-slate-200/60">
              <div className="text-right">
                <p className="font-semibold text-slate-900 text-sm">
                  Enable plugin
                </p>
              </div>
              <button
                onClick={() => setPluginEnabled(!pluginEnabled)}
                className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                  pluginEnabled
                    ? "bg-gradient-to-r from-green-500 to-green-600"
                    : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                    pluginEnabled ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mt-8 md:mt-12 w-full max-w-screen-2xl mx-auto px-4 px-6 ">
          <div className="bg-white rounded-2xl p-6 ">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-8 md:mb-10">
              Set up Request Quote
            </h2>

            <div className="space-y-4">
              <div className="flex items-center h-16 border-2 border-gray-300 hover:border-black px-4 ">
                <s className="text-gray-500">1. Activate Free Trial</s>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-black ">
                <span className="text-base font-medium">2. Customize Form</span>

                {formFieldsSaved && formStylingSaved && (
                  <span className="text-xs  font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                    Completed
                  </span>
                )}
                {formFieldsSaved && formStylingSaved ? (
                  <span className="text-green-600 font-medium">✓</span>
                ) : (
                  <button
                    onClick={() => {
                      dashboard.navigate({
                        pageId: "3f99a2ad-ecb1-46d9-a512-53f271a37088",
                      });
                    }}
                    className="rounded-full bg-blue-600 text-white px-5  py-2 text-sm  hover:border-black "
                  >
                    Customize Form
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-black">
                <span className="text-base font-medium">
                  3. Customize Button
                </span>
                {buttonStylingSaved && (
                  <span className="text-xs  font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                    Completed
                  </span>
                )}
                {buttonStylingSaved ? (
                  <span className="text-green-600 font-medium">✓</span>
                ) : (
                  <button
                    onClick={() => {
                      dashboard.navigate({
                        pageId: "3f99a2ad-ecb1-46d9-a512-53f271a37088",
                      });
                    }}
                    className="rounded-full bg-blue-600 text-white px-5  py-2 text-sm  hover:bg-blue-700 "
                  >
                    Customize Button
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-black">
                <span className="text-base font-medium">
                  4. Assign Placement
                </span>
                {placementSaved && (
                  <span className="text-xs  font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                    Completed
                  </span>
                )}
                {placementSaved ? (
                  <span className="text-green-600 font-medium">✓</span>
                ) : (
                  <button
                    onClick={() => {
                      dashboard.navigate({
                        pageId: "3f99a2ad-ecb1-46d9-a512-53f271a37088",
                      });
                    }}
                    className="rounded-full bg-blue-600 text-white px-5 py-2 text-sm  hover:bg-blue-700 "
                  >
                    Assign Placement
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-black">
                <span className="text-base font-medium">
                  5. Enable/Disable A Quote For all Products or Specific
                  Products
                </span>
                {productPlacementSaved && (
                  <span className="text-xs  font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                    Completed
                  </span>
                )}

                {productPlacementSaved ? (
                  <span className="text-green-600 font-medium">✓</span>
                ) : (
                  <button
                    className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm hover:bg-blue-700"
                    onClick={() => setActiveTab("products")}
                  >
                    Enable/Disable Product
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-black">
                <span className="text-base font-medium">6. Enable Plugin</span>

                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Enable Plugin
                </button>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-black">
                <span className="text-base font-medium">7. Preview</span>

                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Preview
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white mx-5 rounded-xl  md:mt-6  max-w-screen-2xl mx-auto px-6 border border-slate-200/60 overflow-hidden">
          <div className="mt-4">
            <div className="flex gap-8">
              <button
                onClick={() => setActiveTab("quotes")}
                className={`pb-4 px-1 font-medium text-sm border-b-2 ${
                  activeTab === "quotes"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                Quote Request
              </button>
              <button
                onClick={() => setActiveTab("products")}
                className={`pb-4 px-1 font-medium text-sm border-b-2 ${
                  activeTab === "products"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                Enable Quote request on product
              </button>
            </div>
          </div>
        </div>

        <div className=" mx-5 mt-4 shadow-xl border border-slate-200/60 overflow-hidden">
          <div className="p-8">
            {activeTab === "quotes" && (
              <div className="mb-8 ">
                <h1 className="text-3xl mt-6 font-semibold">
                  Quote Request
                </h1>
                <p className="text-gray-800 mt-2">
                  Add request for quote feature to excel your sales.
                </p>
              <div className="mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center justify-center">
                      <div className="text-5xl font-bold text-slate-900 mb-2">
                        {quotes.length}
                      </div>
                      <div className="text-sm text-slate-600 text-center">
                        Number of quote request received
                      </div>
                    </div>
                    <div className="md:col-span-4 bg-white rounded-xl border border-slate-200 p-6">
                      <div className="grid grid-cols-4 gap-8">
                        <div className="flex flex-col items-center justify-center border-l border-slate-200 pl-8">
                          <div className="text-5xl font-bold text-slate-900 mb-2">
                            {pending}
                          </div>
                          <div className="text-sm text-blue-600 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Pending
                          </div>
                        </div>

                        <div className="flex flex-col items-center justify-center border-l border-slate-200 pl-8">
                          <div className="text-5xl font-bold text-slate-900 mb-2">
                            {progressQuotes}
                          </div>
                          <div className="text-sm text-blue-600 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            In Progress
                          </div>
                        </div>
                        <div className="flex flex-col items-center justify-center border-l border-slate-200 pl-8">
                          <div className="text-5xl font-bold text-slate-900 mb-2">
                            {onHold}
                          </div>
                          <div className="text-sm text-orange-600 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                            On Hold
                          </div>
                        </div>
                        <div className="flex flex-col items-center justify-center border-l border-slate-200 pl-8">
                          <div className="text-5xl font-bold text-slate-900 mb-2">
                            {completedQuotes}
                          </div>
                          <div className="text-sm text-emerald-600 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Completed
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
               </div>
                <div className="bg-white rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Requested Quotes
                    </h3>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search product"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm "
                      />
                    </div>
                  </div>

                  {loadingQuotes ? (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 border-4 border-blue-500  rounded-full "></div>
                      <p className="text-slate-600">Loading quotes...</p>
                    </div>
                  ) : filteredQuotes.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center "></div>
                      <h3 className="font-bold text-slate-900 mb-2">
                        No quotes yet
                      </h3>
                      <p className="text-sm text-slate-600">
                        Quote requests will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-[#00001A]">
                          <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white ">
                              Created Date
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white ">
                              Product
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white ">
                              Customer Info
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-white ">
                              Contact
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-white">
                              Status
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-white">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {filteredQuotes.map((quote) => (
                            <tr
                              key={quote._id}
                              onClick={() => {
                                setSelectedQuote(quote);
                                setRemark(quote.remark || "");
                                setEditedMessage(quote.message || "");
                                setIsEditingMessage(false);
                              }}
                              className="hover:bg-slate-50 cursor-pointer "
                            >
                              <td className="px-6 py-4  text-sm text-slate-900">
                                {quote._createdDate
                                  ? new Date(
                                      quote._createdDate,
                                    ).toLocaleDateString()
                                  : "-"}
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  {quote.productDetails?.image && (
                                    <img
                                      src={quote.productDetails.image}
                                      alt={quote.productDetails.name}
                                      className="w-12 h-12 rounded-lg object-cover"
                                    />
                                  )}
                                  <div>
                                    <div className="font-medium text-slate-900">
                                      {quote.productDetails?.name || "-"}
                                    </div>
                                    <div className="text-sm text-slate-500">
                                      SKU {quote.productDetails?.sku || "-"}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="font-medium text-slate-900">
                                  {quote.name || "-"}
                                </div>
                                <div className="text-sm text-slate-500">
                                  {quote.country || "-"}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-sm text-slate-900">
                                  {quote.phone || "-"}
                                </div>
                                <div className="text-sm text-slate-500">
                                  {quote.email || "-"}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <StatusDropdown quote={quote} />
                              </td>
                              <td className="px-6 py-4 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedQuote(quote);
                                      setRemark(quote.remark || "");
                                      setEditedMessage(quote.message || "");
                                      setIsEditingMessage(false);
                                    }}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                    title="View"
                                  ></button>
                                  <button
                                    onClick={(e) => {
                                      setShowDetailModal(true);
                                    }}
                                  >
                                    <Eye
                                      size={20}
                                      className="text-slate-600 hover:text-slate-900"
                                    />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setQuoteToDelete(quote._id);
                                      setShowConfirm(true);
                                    }}
                                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                                    title="Delete"
                                  >
                                    <Trash size={20} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "products" && (
              <div className="w-full">
                {showBulkActionModal && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">
                        Bulk Action
                      </h3>
                      <p className="text-gray-600 mb-6">
                        You have selected {selectedProducts.length} product(s).
                        What would you like to do?
                      </p>

                      <div className="flex flex-wrap gap-2 ">
                        <button
                          className="px-2 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={bulkActionLoading}
                          onClick={() => {
                            setShowBulkActionModal(false);
                            setSelectedProducts([]);
                            setSelectAllChecked(false);
                          }}
                        >
                          Cancel
                        </button>

                        <button
                          className="px-2 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={bulkActionLoading}
                          onClick={async () => {
                            setBulkActionLoading(true);
                           
                              await handleBulkAction(true);
                              await getProductSelections();
                         
                              setBulkActionLoading(false);
                        
                          }}
                        >
                          Enable All
                        </button>

                        <button
                          className="px-2 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={bulkActionLoading}
                          onClick={async () => {
                            setBulkActionLoading(true);
                           
                              await handleBulkAction(false);
                              await getProductSelections();
                           
                            setBulkActionLoading(false);
                          }}
                        >
                          Disable All
                        </button>

                        <button
                          className="px-2 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={bulkActionLoading}
                          onClick={async () => {
                            setBulkActionLoading(true);
                          
                              await handleBulkHideAction(true);
                              await getProductStatus();
                          
                              setBulkActionLoading(false);
                            

                     
                          }}
                        >
                          Hide All
                        </button>

                        <button
                          className="px-2 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={bulkActionLoading}
                          onClick={async () => {
                            setBulkActionLoading(true);
                        
                              await handleBulkHideAction(false);
                            
                              setBulkActionLoading(false);
                            
                          }}
                        >
                          Unhide All
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mb-6">
                  <h2 className="text-3xl mt-6 font-semibold">
                    Activate quote request on products
                  </h2>
                   <p className="text-gray-800 mt-2">
                  Add quote request feature to specific products in your store.
                </p>
                
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-gray-900">
                      Product
                    </h3>
                    <div className="flex bg-blue-500 items-center gap-2"></div>
                  </div>

                  {loadingProducts ? (
                    <div className="flex items-center justify-center py-10">
                      <p className="text-gray-600">Loading products...</p>
                    </div>
                  ) : products.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-10 text-center">
                      <p className="text-gray-900 mb-2">
                        No products found in your store.
                      </p>
                      <p className="text-sm text-gray-500">
                        Make sure you have products published in your Wix Stores
                        catalog.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-white rounded-lg overflow-hidden">
                        <div className="flex bg-[#00001A] items-center px-4 py-3">
                          <div className="w-[5%] flex justify-center">
                            <input
                              type="checkbox"
                              className="w-[18px] h-[18px] cursor-pointer accent-blue-500"
                              checked={selectAllChecked}
                              onChange={(e) => {
                                const isChecked = e.target.checked;
                                setSelectAllChecked(isChecked);

                                if (isChecked) {
                                  const allProductIds = paginatedProducts.map(
                                    (p) => p._id,
                                  );
                                  setSelectedProducts(allProductIds);
                                  setShowBulkActionModal(true);
                                } else {
                                  setSelectedProducts([]);
                                }
                              }}
                            />
                          </div>
                          <div className="w-[40%]">
                            <span className="text-white font-normal">
                              Product Name
                            </span>
                          </div>
                          <div className="w-[30%] text-center">
                            <span className="text-white font-normal">
                              Activate Ask for Quote
                            </span>
                          </div>
                          <div className="w-[25%] text-center">
                            <span className="text-white font-normal">
                              Hide Price & Add To Cart
                            </span>
                          </div>
                        </div>

                        {paginatedProducts.map((product, index) => {
                          const imageUrl = getProductImageUrl(
                            product.media?.main?.image,
                          );
                          const isEnabled = !!productSelections[product._id];
                          const isChecked = !!productStatus[product._id];

                          return (
                            <div
                              key={product._id}
                              className={`flex items-center px-4 py-4 ${
                                index < paginatedProducts.length - 1
                                  ? "border-b border-gray-100"
                                  : ""
                              } hover:bg-gray-50/50 transition-colors`}
                            >
                              <div className="w-[5%] flex justify-center">
                                <input
                                  type="checkbox"
                                  className="w-5 h-5 accent-blue-500 cursor-pointer"
                                  checked={selectedProducts.includes(
                                    product._id,
                                  )}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedProducts([
                                        ...selectedProducts,
                                        product._id,
                                      ]);
                                    } else {
                                      setSelectedProducts(
                                        selectedProducts.filter(
                                          (id) => id !== product._id,
                                        ),
                                      );
                                      setSelectAllChecked(false);
                                    }
                                  }}
                                />
                              </div>

                              <div className="w-[40%] flex items-center gap-3">
                                {imageUrl ? (
                                  <img
                                    src={imageUrl}
                                    alt={product.name}
                                    className="w-12 h-12 object-cover rounded-md bg-gray-100 flex-shrink-0"
                                    onError={(e) => {
                                      (
                                        e.target as HTMLImageElement
                                      ).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center text-gray-400 text-xl "></div>
                                )}

                                <span className="text-gray-900 font-medium truncate">
                                  {product.name}
                                </span>
                              </div>

                              <div className="w-[30%] flex justify-center">
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={isEnabled}
                                    onChange={async () => {
                                      const enable = !isEnabled;
                                      try {
                                        await toggleProductSelection({
                                          id: product._id,
                                          name: product.name,
                                          enable,
                                        });
                                        localStorage.setItem(
                                          `quote_request`,
                                          "true",
                                        );
                                        setProductSelections((prev) => ({
                                          ...prev,
                                          [product._id]: enable,
                                        }));
                                        dashboard.showToast({
                                          message: `Quote request ${enable ? "enabled" : "disabled"}`,
                                          type: "success",
                                        });
                                      } catch {
                                        dashboard.showToast({
                                          message: "Failed to update",
                                          type: "error",
                                        });
                                      }
                                    }}
                                  />
                                  <div
                                    className={`h-5 w-10 rounded-full bg-gray-300 peer-checked:bg-green-500 after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5
  `}
                                  />
                                </label>
                              </div>

                              <div className="w-[20%] flex justify-center">
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={isChecked}
                                    onChange={async () => {
                                      const enable = !isChecked;
                                      try {
                                        const response = await saveProducts({
                                          id: product._id,
                                          name: product.name,
                                          enable,
                                        });
                                        console.log(
                                          "saveProducts response:",
                                          response,
                                        );
                                        setProductStatus((prev) => ({
                                          ...prev,
                                          [product._id]: enable,
                                        }));
                                        dashboard.showToast({
                                          message: `Price hidden ${enable ? "enabled" : "disabled"}`,
                                          type: "success",
                                        });
                                      } catch {
                                        dashboard.showToast({
                                          message: "Failed to update status",
                                          type: "error",
                                        });
                                      }
                                    }}
                                  />
                                  <div
                                    className="h-5 w-10 rounded-full bg-gray-300 peer-checked:bg-green-500 after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5
          "
                                  ></div>
                                </label>
                              </div>

                              <div className="w-[5%] flex justify-center">
                                <button
                                  className="text-gray-400 hover:text-blue-600 transition-colors p-1 rounded hover:bg-gray-100"
                                  onClick={() => {
                                    console.log("Navigating to:", name);
                                    const url = `${name}/product-page/${product._id}`;
                                    console.log("Constructed URL:", url);
                                    window.open(url, "_blank");
                                  }}
                                  title="Open product page"
                                >
                                  <span className="text-lg font-medium">
                                    <ExternalLink />
                                  </span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {selectedProducts.length > 0 && !showBulkActionModal && (
                        <div className="mt-4 flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                          <span className="text-blue-900 font-medium">
                            {selectedProducts.length} product(s) selected
                          </span>
                          <button
                            className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 "
                            onClick={() => setShowBulkActionModal(true)}
                          >
                            Bulk Action
                          </button>
                          <button
                            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                            onClick={() => {
                              setSelectedProducts([]);
                              setSelectAllChecked(false);
                            }}
                          >
                            Clear Selection
                          </button>
                        </div>
                      )}
                      {totalProductPages > 1 && (
                        <div className="flex items-center gap-4 mt-5">
                          <button
                            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            disabled={productPage === 1}
                            onClick={() => setProductPage((p) => p - 1)}
                          >
                            Previous
                          </button>
                          <span className="text-sm text-gray-500">
                            Page {productPage} of {totalProductPages}
                          </span>
                          <button
                            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            disabled={productPage === totalProductPages}
                            onClick={() => setProductPage((p) => p + 1)}
                          >
                            Next
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {showDetailModal && selectedQuote && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[94vh] overflow-y-auto">
            <div className="px-6 py-3.5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-semibold text-gray-900">
                Quote Details
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-1.5 hover:bg-gray-200 rounded-full"
              >
                <span className="text-xl leading-none">X</span>
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 auto-rows-min">
              <div className="col-span-1 border border-gray-200 rounded-lg bg-white">
                <div className="px-5 py-3 border-b border-gray-100 bg-blue-50/40">
                  <h3 className="text-base font-semibold text-gray-800">
                    Customer Details
                  </h3>
                </div>
                <div className="p-4 text-sm grid grid-cols-2 gap-x-6 gap-y-2.5">
                  <div>
                    <div className="text-gray-500">Name</div>
                    <div className="font-medium">
                      {selectedQuote.name || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Email</div>
                    <div className="font-medium break-all">
                      {selectedQuote.email || "—"}
                    </div>
                  </div>

                  <div className="col-span-2 border-t border-gray-100 pt-2.5 mt-1">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                      <div>
                        <div className="text-gray-500">Phone</div>
                        <div className="font-medium">
                          {selectedQuote.phone || "—"}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500">Country</div>
                        <div className="font-medium">
                          {selectedQuote.country || "—"}
                        </div>
                      </div>
                      {selectedQuote.company && (
                        <div className="col-span-2">
                          <div className="text-gray-500">Company</div>
                          <div className="font-medium">
                            {selectedQuote.company}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg bg-white flex flex-col h-[100px] ">
                <div className="px-5 py-2.5  border-gray-100 bg-indigo-500 ">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Message
                  </h3>
                </div>
                <div
                  className="p-3.5 text-sm text-gray-700 flex-1 bg-white/50"
                  style={{ maxHeight: "160px" }}
                >
                  {selectedQuote.message || "—"}
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg bg-white">
                <div className="px-5 py-3 border-b border-gray-100 bg-amber-50/40">
                  <h3 className="text-base font-semibold text-gray-800">
                    Product Details
                  </h3>
                </div>
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    {selectedQuote.productDetails?.image && (
                      <img
                        src={selectedQuote.productDetails.image}
                        alt=""
                        className="w-20 h-20  rounded border bg-white p-1 border-gray-200"
                      />
                    )}
                    <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-2.5 text-sm">
                      <div>
                        <div className="text-gray-500">Product</div>
                        <div className="font-medium">
                          {selectedQuote.productDetails?.name || "—"}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500">Price</div>
                        <div className="font-medium">
                          {selectedQuote.productDetails?.formattedPrice || "—"}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500">Quantity</div>
                        <div className="font-medium">
                          {selectedQuote.quantity || "—"}
                        </div>
                      </div>
                      {selectedQuote.color && (
                        <div>
                          <div className="text-gray-500">Color</div>
                          <div className="mt-1.5">
                            <div
                              className="w-6 h-6 rounded-full border border-gray-300"
                              style={{ backgroundColor: selectedQuote.color }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="border border-gray-200 rounded-lg bg-white">
                  <div className="px-5 py-3 border-b border-gray-100 bg-green-50/30">
                    <h3 className="text-base font-semibold text-gray-800">
                      Status
                    </h3>
                  </div>
                  <div className="p-3.5">
                    <select
                      value={selectedQuote.status || "Pending"}
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        if (selectedQuote.status === "Completed") return;
                        toggleStatus(selectedQuote._id, newStatus);
                        setSelectedQuote({
                          ...selectedQuote,
                          status: newStatus,
                        });
                      }}
                      disabled={
                        selectedQuote.status === "Completed" ||
                        updatingIds.has(selectedQuote._id)
                      }
                      className="w-full px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-md text-sm font-medium "
                    >
                      <option value="Pending">Pending</option>
                      <option value="On Hold">On Hold</option>
                      <option value="On Progress">On Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg bg-white flex flex-col">
                  <div className="px-5 py-3 border-b border-gray-100 bg-purple-50">
                    <h3 className="text-base font-semibold text-gray-800">
                      Remark
                    </h3>
                  </div>

                  {selectedQuote.remark ? (
                    <div className="p-4 border-gray-100 relative text-sm text-gray-800 ">
                      {selectedQuote.remark}
                      <button
                        onClick={handleDeleteRemark}
                        className=" text-red-500 hover:text-red-700"
                      >
                        <Trash size={15} className=" mx-10" />
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500 ">
                      Add remark
                    </div>
                  )}
                  <div className="p-4 pt-3">
                    <textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="Add remark..."
                      className="w-full px-3 py-2.5 text-sm border border-gray-300 "
                      rows={2}
                    />
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={handleSaveRemark}
                        disabled={!remark.trim() || isSavingRemark}
                        className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium"
                      >
                        {isSavingRemark ? "Saving…" : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/10 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Delete Quote
            </h3>
            <p className="text-slate-600 ">
              Are you sure you want to delete this quote?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isDeletingQuote}
                className="px-6 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-medium "
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (quoteToDelete) {
                    handleDelete(quoteToDelete);
                  } else {
                    console.warn("No quote ID available for deletion");
                    dashboard.showToast({
                      message: "Cannot delete quote ID missing",
                      type: "error",
                    });
                  }
                  setShowConfirm(false);
                }}
                disabled={isDeletingQuote || !quoteToDelete}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeletingQuote ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CombinedDashboard;
