import React, { type FC, useState, useEffect } from "react";
import { dashboard } from "@wix/dashboard";
import {
  getQuotes,
  deleteQuote,
  updateQuote,
  loadProducts,
  getProductSelections,
  toggleProductSelection,
  saveProducts,
  getProductStatus,
} from "../../backend/crud-quotes.web";
import "@wix/design-system/styles.global.css";
import {
  createHide,
  createQuotes,
  createButtonImplementationCollection,
  createPluginSlotCollection,
  createProductSelectionCollection,
  createQuoteDesignFormConfigCollection,
  createQuoteFormConfigCollection,
} from "../../backend/crud-quotes.web";

import "../../index.css";
const CombinedDashboard: FC = () => {
  const [pluginEnabled, setPluginEnabled] = useState(true);
  const PRODUCTS_PER_PAGE = 10;
  const [isLoadingSetup, setIsLoadingSetup] = useState(false);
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
  const [productStatus, setProductStatus] = useState<Record<string, boolean>>(
    {},
  );
  const [productSelections, setProductSelections] = useState<
    Record<string, boolean>
  >({});
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productPage, setProductPage] = useState(1);
  createHide();
  createButtonImplementationCollection(), createQuotes();
  createPluginSlotCollection(),
    createProductSelectionCollection(),
    createQuoteDesignFormConfigCollection(),
    createQuoteFormConfigCollection(),
    useEffect(() => {
    if (activeTab !== "products" || products.length > 0) return;

    const loadProductData = async () => {
      setLoadingProducts(true);
      try {
        const prods = await loadProducts();
        setProducts(Array.isArray(prods) ? prods : []);

        const selRes = await getProductSelections();
        if (selRes?.success) {
          setProductSelections(selRes.selections || {});
        }

        const stat = await getProductStatus();
        if (stat?.success) {
          setProductStatus(stat.selections || {});
        }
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
  }, [activeTab, products.length])

  const handleBulkAction = async (enable: boolean) => {
    const updates: { [key: string]: boolean } = {};
    for (const productId of selectedProducts) {
      const product = paginatedProducts.find((p) => p._id === productId);
      if (product) {
        updates[productId] = enable;
        try {
          await toggleProductSelection({
            id: product._id,
            name: product.name,
            enable,
          });
        } catch (err) {
          console.error("Failed to update product:", product.name);
        }
      }
    }
    setProductSelections((prev) => ({ ...prev, ...updates }));
    dashboard.showToast({
      message: `${selectedProducts.length} product(s) ${enable ? "enabled" : "disabled"}`,
      type: "success",
    });
    setShowBulkActionModal(false);
    setSelectedProducts([]);
    setSelectAllChecked(false);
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
  useEffect(() => {
    fetchQuotes();
  }, []);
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
      await updateQuote(id, {
        status: newStatus,
        isFavorite: newStatus === "Completed",
      });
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
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isCompleted) setIsOpen(!isOpen);
              }}
              disabled={isCompleted}
              className={`px-4 py-2 rounded-full text-xs font-medium ${colors.bg} ${colors.text} ${
                isCompleted
                  ? "cursor-not-allowed"
                  : "cursor-pointer hover:opacity-80"
              } transition-all duration-200 min-w-[110px] text-center`}
            >
              {currentStatus} {!isCompleted && "▼"}
            </button>
            {!isCompleted && isOpen && (
              <div className="absolute top-full mt-1 left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[140px] py-1">
                {statuses.map((s) => (
                  <button
                    key={s}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStatus(quote._id, s);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                      s === currentStatus ? "bg-gray-50 font-medium" : ""
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </>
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
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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
          <div className="bg-white rounded-2xl  p-6 ">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-8 md:mb-10">
              Set up Request Quote
            </h2>

            <div className="space-y-4">
              <div className="flex items-center h-16 border-2 border-gray-300 rounded-xl px-4 ">
                <s className="text-gray-500">1. Activate Free Trial</s>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-blue-400 ">
                <span className="text-base font-medium">2. Customize Form</span>

                <button
                  onClick={() => {
                    dashboard.navigate({
                      pageId: "3f99a2ad-ecb1-46d9-a512-53f271a37088",
                    });
                   
                  }}
                  className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 "
                >
                  Customize Form
                </button>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-blue-400">
                <span className="text-base font-medium">
                  3. Customize Button
                </span>
                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Customize Button
                </button>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-blue-400">
                <span className="text-base font-medium">
                  4. Assign Placement
                </span>

                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Assign Placement
                </button>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-blue-400">
                <span className="text-base font-medium">
                  5. Enable/Disable A Quote For all Products or Specific
                  Products
                </span>

                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Enable/Disable Product
                </button>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-blue-400">
                <span className="text-base font-medium">6. Enable Plugin</span>

                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Enable Plugin
                </button>
              </div>

              <div className="flex items-center justify-between h-16 p-6 border-2 border-gray-300 rounded-xl px-4  hover:border-blue-400">
                <span className="text-base font-medium">7. Preview</span>

                <button className="rounded-full bg-blue-600 text-white px-5 sm:px-6 py-2 text-sm  hover:bg-blue-700 ">
                  Preview
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/60 overflow-hidden">
          <div className="p-8">
            <div className="mb-8 border-b border-slate-200">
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
            {activeTab === "quotes" && (
              <div className="mb-8">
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
                <div>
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
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <svg
                        className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                  </div>

                  {loadingQuotes ? (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-slate-600">Loading quotes...</p>
                    </div>
                  ) : filteredQuotes.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                          className="w-8 h-8 text-slate-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </div>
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
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                              Created Date
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                              Product
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                              Customer Info
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                              Contact
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">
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
                                setShowDetailModal(true);
                              }}
                              className="hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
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
                                      setShowDetailModal(true);
                                    }}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                    title="View"
                                  >
                                    <svg
                                      className="w-5 h-5 text-slate-600"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                      />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setQuoteToDelete(quote._id);
                                      setShowConfirm(true);
                                    }}
                                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete"
                                  >
                                    <svg
                                      className="w-5 h-5 text-red-600"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                      />
                                    </svg>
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
                      <div className="flex gap-3 justify-end">
                        <button
                          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                          className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          disabled={bulkActionLoading}
                          onClick={async () => {
                            setBulkActionLoading(true);
                            await handleBulkAction(false);
                            setBulkActionLoading(false);
                          }}
                        >
                          {bulkActionLoading ? (
                            <>
                              <svg
                                className="animate-spin h-4 w-4"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              Disabling...
                            </>
                          ) : (
                            "Disable All"
                          )}
                        </button>
                        <button
                          className="px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          disabled={bulkActionLoading}
                          onClick={async () => {
                            setBulkActionLoading(true);
                            await handleBulkAction(true);
                            setBulkActionLoading(false);
                          }}
                        >
                          {bulkActionLoading ? (
                            <>
                              <svg
                                className="animate-spin h-4 w-4"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              Enabling...
                            </>
                          ) : (
                            "Enable All"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900">
                    Activate quote request on products
                  </h2>
                  <p className="text-sm text-gray-500 mt-2">
                    Add payment method icons in seconds to enhance trust and
                    checkout clarity.
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-gray-900">
                      Product
                    </h3>
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                      <input
                        type="text"
                        placeholder="Search product"
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-48"
                        onChange={(e) => {
                          const searchTerm = e.target.value.toLowerCase();
                        }}
                      />
                    </div>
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
                      <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="bg-[#1e3a5f] flex items-center px-4 py-3">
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
                              }`}
                            >
                              <div className="w-[5%] flex justify-center">
                                <input
                                  type="checkbox"
                                  className="w-[18px] h-[18px] cursor-pointer accent-blue-500"
                                  checked={selectedProducts.includes(
                                    product._id,
                                  )}
                                  onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    if (isChecked) {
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
                                    className="w-[50px] h-[50px] object-cover rounded bg-gray-100"
                                    onError={(e) => {
                                      (
                                        e.target as HTMLImageElement
                                      ).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <div className="w-[50px] h-[50px] bg-gray-200 rounded flex items-center justify-center">
                                    <svg
                                      className="w-6 h-6 text-gray-400"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                      />
                                    </svg>
                                  </div>
                                )}
                                <span className="text-gray-900 font-normal">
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
                                        setProductSelections((prev) => ({
                                          ...prev,
                                          [product._id]: enable,
                                        }));
                                        dashboard.showToast({
                                          message: `Product ${enable ? "enabled" : "disabled"}`,
                                          type: "success",
                                        });
                                      } catch (err) {
                                        dashboard.showToast({
                                          message: "Failed to update product",
                                          type: "error",
                                        });
                                      }
                                    }}
                                  />
                                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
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
                                      console.log(
                                        "Button clicked, enable is:",
                                        enable,
                                      );
                                      try {
                                        const response = await saveProducts({
                                          id: product._id,
                                          name: product.name,
                                          enable,
                                        });
                                        console.log(
                                          "Backend Respose is ",
                                          response,
                                        );
                                        setProductStatus((prev) => ({
                                          ...prev,
                                          [product._id]: enable,
                                        }));
                                        dashboard.showToast({
                                          message: `Product Status ${enable ? "checked" : "Unchecked"}`,
                                          type: "success",
                                        });
                                      } catch (err) {
                                        dashboard.showToast({
                                          message:
                                            "Failed to update product status",
                                          type: "error",
                                        });
                                      }
                                    }}
                                  />
                                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-400"></div>
                                </label>
                              </div>
                              <div className="w-[5%] flex justify-center">
                                <button
                                  className="text-gray-400 hover:text-gray-600 transition-colors"
                                  onClick={() => {
                                    window.open(
                                      `/product-page/${product._id}`,
                                      "_blank",
                                    );
                                  }}
                                >
                                  <svg
                                    className="w-[18px] h-[18px]"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                    />
                                  </svg>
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
                            className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                            onClick={() => setShowBulkActionModal(true)}
                          >
                            Bulk Action
                          </button>
                          <button
                            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-slate-900 rounded-2xl p-8 text-white">
            <h3 className="text-xl font-bold mb-2">Contact Support</h3>
            <p className="text-slate-300 mb-4 text-sm">
              Need help or have a question?
            </p>
            <p className="text-slate-400 text-sm mb-6">
              Our team is here to provide friendly and reliable support.
            </p>
            <button className="bg-white text-slate-900 px-6 py-3 rounded-lg font-medium hover:bg-slate-100 transition-colors flex items-center gap-2">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              Contact Support
            </button>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-200">
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Request Feature
            </h3>
            <p className="text-slate-700 mb-4 text-sm">
              Have an idea that could improve this app?
            </p>
            <p className="text-slate-600 text-sm mb-6">
              Share your feature request to help us enhance your experience.
            </p>
            <button className="bg-slate-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-slate-800 transition-colors flex items-center gap-2">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
              Request Feature
            </button>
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
                <svg
                  className="w-5 h-5 text-gray-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 auto-rows-min">
              <div className="col-span-1 border border-gray-200 rounded-lg bg-white">
                <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2.5 bg-blue-50/40">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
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
              <div className="border border-gray-200 rounded-lg bg-white flex flex-col h-[100px] lg:h-[160px]">
                <div className="px-5 py-2.5 border-b border-gray-100 flex items-center gap-2 bg-indigo-50/40 shrink-0">
                  <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
                    <svg
                      className="w-3.5 h-3.5 text-indigo-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    Message
                  </h3>
                </div>
                <div
                  className="p-3.5 text-sm text-gray-700 whitespace-pre-wrap overflow-y-auto flex-1 bg-white/50"
                  style={{ maxHeight: "160px" }}
                >
                  {selectedQuote.message || "—"}
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg bg-white">
                <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2.5 bg-amber-50/40">
                  <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-amber-700"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                  </div>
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
                        className="w-20 h-20 object-contain rounded border bg-white p-1 border-gray-200"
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
                  <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2.5 bg-green-50/30">
                    <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-green-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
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
                      className="w-full px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-md text-sm font-medium text-emerald-800 focus:outline-none focus:ring-1 focus:ring-emerald-400 disabled:opacity-70"
                    >
                      <option value="Pending">Pending</option>
                      <option value="On Hold">On Hold</option>
                      <option value="On Progress">On Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg bg-white flex flex-col">
                  <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2.5 bg-purple-50/30">
                    <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-purple-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-base font-semibold text-gray-800">
                      Remark
                    </h3>
                  </div>
                  {selectedQuote.remark ? (
                    <div className="p-4 border-b border-gray-100 relative text-sm text-gray-800 whitespace-pre-wrap">
                      {selectedQuote.remark}
                      <button
                        onClick={handleDeleteRemark}
                        className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                      >
                        <svg
                          className="w-4.5 h-4.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500 italic">
                      Add remark
                    </div>
                  )}
                  <div className="p-4 pt-3">
                    <textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="Add remark..."
                      className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-400 min-h-[70px] resize-y"
                      rows={2}
                    />
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={handleSaveRemark}
                        disabled={!remark.trim() || isSavingRemark}
                        className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded transition disabled:opacity-60"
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
      {/* {showConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Delete Quote
            </h3>
            <p className="text-slate-600 mb-6">
              Are you sure you want to delete this quote? This action cannot be
              undone.
            </p>
            <div>
              Selected Quote is {selectedQuote}
              </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isDeletingQuote}
                className="px-6 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
              onClick={()=> handleDelete(selectedQuote?._id)}
             disabled={isDeletingQuote}
               className="px-6 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-medium  bg-blue-400 hover:bg-red-500 transition-colors disabled:opacity-50">
                Yes
              </button>

            </div>
          </div>
        </div>
      )} */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Delete Quote
            </h3>
            <p className="text-slate-600 mb-6">
              Are you sure you want to delete this quote? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isDeletingQuote}
                className="px-6 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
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


// import React, { type FC, useState, useEffect } from "react";
// import { dashboard } from "@wix/dashboard";
// import {
//   getQuotes,
//   deleteQuote,
//   updateQuote,
//   loadProducts,
//   getProductSelections,
//   toggleProductSelection,
//   saveProducts,
//   getProductStatus,createButtonImplementationCollection,
//   createHide,
//   createPluginSlotCollection,
//   createProductSelectionCollection,
//   createQuoteDesignFormConfigCollection,
//   createQuoteFormConfigCollection,
//   createQuotes,
// } from "../../backend/crud-quotes.web";
// import "@wix/design-system/styles.global.css";
// import "../../index.css";

// const PRODUCTS_PER_PAGE = 10;

// const CombinedDashboard: FC = () => {
//   const [pluginEnabled, setPluginEnabled] = useState(true);
//   const [activeTab, setActiveTab] = useState<"quotes" | "products">("quotes");

  
//   const [quotes, setQuotes] = useState<any[]>([]);
//   const [loadingQuotes, setLoadingQuotes] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedQuote, setSelectedQuote] = useState<any>(null);
//   const [showDetailModal, setShowDetailModal] = useState(false);
//   const [remark, setRemark] = useState("");
//   const [isSavingRemark, setIsSavingRemark] = useState(false);
//   const [isDeletingRemark, setIsDeletingRemark] = useState(false);
//   const [quoteToDelete, setQuoteToDelete] = useState<string | null>(null);
//   const [showConfirm, setShowConfirm] = useState(false);
//   const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

// createButtonImplementationCollection(),
//   createHide(),
//   createPluginSlotCollection(),
//   createProductSelectionCollection(),
//   createQuoteDesignFormConfigCollection(),
//   createQuoteFormConfigCollection(),
//   createQuotes()
//   const [products, setProducts] = useState<any[]>([]);
//   const [productSelections, setProductSelections] = useState<Record<string, boolean>>({});
//   const [productStatus, setProductStatus] = useState<Record<string, boolean>>({});
//   const [loadingProducts, setLoadingProducts] = useState(false);
//   const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
//   const [selectAllChecked, setSelectAllChecked] = useState(false);
//   const [showBulkActionModal, setShowBulkActionModal] = useState(false);
//   const [bulkActionLoading, setBulkActionLoading] = useState(false);
//   const [productPage, setProductPage] = useState(1);

//   // Load quotes once on mount
//   useEffect(() => {
//     fetchQuotes();
//   }, []);

//   // Load products when switching to products tab
//   useEffect(() => {
//     if (activeTab !== "products" || products.length > 0) return;

//     const loadProductData = async () => {
//       setLoadingProducts(true);
//       try {
//         const prods = await loadProducts();
//         setProducts(Array.isArray(prods) ? prods : []);

//         const selRes = await getProductSelections();
//         if (selRes?.success) {
//           setProductSelections(selRes.selections || {});
//         }

//         const stat = await getProductStatus();
//         if (stat?.success) {
//           setProductStatus(stat.selections || {});
//         }
//       } catch (err) {
//         console.error("Failed to load products:", err);
//         dashboard.showToast({
//           message: "Failed to load products",
//           type: "error",
//         });
//       } finally {
//         setLoadingProducts(false);
//       }
//     };

//     loadProductData();
//   }, [activeTab, products.length]);

//   const fetchQuotes = async () => {
//     setLoadingQuotes(true);
//     try {
//       const response = await getQuotes();
//       setQuotes(response.items || []);
//     } catch (err) {
//       console.error("Error fetching quotes:", err);
//       dashboard.showToast({ message: "Failed to load quotes", type: "error" });
//     } finally {
//       setLoadingQuotes(false);
//     }
//   };

//   const handleDelete = async (id: string) => {
//     try {
//       await deleteQuote(id);
//       setQuotes((prev) => prev.filter((q) => q._id !== id));
//       dashboard.showToast({ message: "Quote deleted", type: "success" });
//     } catch (err) {
//       dashboard.showToast({ message: "Delete failed", type: "error" });
//     }
//   };

//   const toggleStatus = async (id: string, newStatus: string) => {
//     const currentQuote = quotes.find((q) => q._id === id);
//     if (!currentQuote) return;

//     if (currentQuote.status === "Completed" && newStatus !== "Completed") {
//       dashboard.showToast({
//         message: "Completed status cannot be changed",
//         type: "warning",
//       });
//       return;
//     }

//     setUpdatingIds((prev) => new Set([...prev, id]));
//     setQuotes((prev) =>
//       prev.map((q) => (q._id === id ? { ...q, status: newStatus } : q))
//     );

//     try {
//       await updateQuote(id, {
//         status: newStatus,
//         isFavorite: newStatus === "Completed",
//       });
//       dashboard.showToast({
//         message: `Status updated to ${newStatus}`,
//         type: "success",
//       });
//     } catch (err) {
//       setQuotes((prev) =>
//         prev.map((q) =>
//           q._id === id ? { ...q, status: currentQuote.status } : q
//         )
//       );
//       dashboard.showToast({ message: "Failed to update status", type: "error" });
//     } finally {
//       setUpdatingIds((prev) => {
//         const newSet = new Set(prev);
//         newSet.delete(id);
//         return newSet;
//       });
//     }
//   };

//   const handleSaveRemark = async () => {
//     if (!selectedQuote || !remark.trim()) {
//       dashboard.showToast({ message: "Please enter a remark", type: "error" });
//       return;
//     }

//     setIsSavingRemark(true);
//     try {
//       await updateQuote(selectedQuote._id, { remark: remark.trim() });
//       await fetchQuotes(); // refresh list
//       const updated = quotes.find((q) => q._id === selectedQuote._id);
//       if (updated) setSelectedQuote(updated);
//       dashboard.showToast({ message: "Remark saved", type: "success" });
//     } catch (err) {
//       dashboard.showToast({ message: "Failed to save remark", type: "error" });
//     } finally {
//       setIsSavingRemark(false);
//     }
//   };

//   const handleDeleteRemark = async () => {
//     if (!selectedQuote) return;
//     setIsDeletingRemark(true);
//     try {
//       await updateQuote(selectedQuote._id, { remark: "" });
//       await fetchQuotes();
//       setRemark("");
//       const updated = quotes.find((q) => q._id === selectedQuote._id);
//       if (updated) setSelectedQuote(updated);
//       dashboard.showToast({ message: "Remark deleted", type: "success" });
//     } catch (err) {
//       dashboard.showToast({ message: "Failed to delete remark", type: "error" });
//     } finally {
//       setIsDeletingRemark(false);
//     }
//   };

//   const handleBulkAction = async (enable: boolean) => {
//     setBulkActionLoading(true);
//     const updates: Record<string, boolean> = {};

//     for (const productId of selectedProducts) {
//       const product = products.find((p) => p._id === productId);
//       if (product) {
//         updates[productId] = enable;
//         try {
//           await toggleProductSelection({
//             id: product._id,
//             name: product.name,
//             enable,
//           });
//         } catch (err) {
//           console.error(`Failed to update ${product.name}`);
//         }
//       }
//     }

//     setProductSelections((prev) => ({ ...prev, ...updates }));
//     dashboard.showToast({
//       message: `${selectedProducts.length} product(s) ${enable ? "enabled" : "disabled"}`,
//       type: "success",
//     });

//     setShowBulkActionModal(false);
//     setSelectedProducts([]);
//     setSelectAllChecked(false);
//     setBulkActionLoading(false);
//   };

//   const getProductImageUrl = (imageString?: string, width = 60, height = 60) => {
//     if (!imageString || !imageString.startsWith("wix:image://v1/")) return undefined;
//     const match = imageString.match(/wix:image:\/\/v1\/([^/]+)\/([^#]+)#/);
//     if (!match) return undefined;
//     const uploadId = match[1];
//     const filename = match[2];
//     return `https://static.wixstatic.com/media/${uploadId}/v1/fit/w_${width},h_${height},al_c,q_80/${filename}`;
//   };

//   const paginatedProducts = products.slice(
//     (productPage - 1) * PRODUCTS_PER_PAGE,
//     productPage * PRODUCTS_PER_PAGE
//   );
//   const totalProductPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

//   const filteredQuotes = quotes.filter(
//     (q) =>
//       searchTerm === "" ||
//       q.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       q.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       q.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       q.productDetails?.name?.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   const pending = quotes.filter((q) => !q.status || q.status === "Pending").length;
//   const completedQuotes = quotes.filter((q) => q.status === "Completed").length;
//   const progressQuotes = quotes.filter((q) => q.status === "On Progress").length;
//   const onHold = quotes.filter((q) => q.status === "On Hold").length;

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "Completed": return { bg: "bg-emerald-100", text: "text-emerald-700", border: "border-emerald-200" };
//       case "On Progress": return { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200" };
//       case "On Hold": return { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" };
//       default: return { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200" };
//     }
//   };

//   const StatusDropdown: FC<{ quote: any }> = ({ quote }) => {
//     const [isOpen, setIsOpen] = useState(false);
//     const currentStatus = quote.status || "Pending";
//     const isUpdating = updatingIds.has(quote._id);
//     const isCompleted = currentStatus === "Completed";
//     const statuses = ["Pending", "On Hold", "On Progress", "Completed"];
//     const colors = getStatusColor(currentStatus);

//     return (
//       <div className="relative">
//         {isUpdating ? (
//           <div className="text-xs text-gray-500">Updating...</div>
//         ) : (
//           <>
//             <button
//               onClick={(e) => {
//                 e.stopPropagation();
//                 if (!isCompleted) setIsOpen(!isOpen);
//               }}
//               disabled={isCompleted}
//               className={`px-4 py-2 rounded-full text-xs font-medium ${colors.bg} ${colors.text} ${
//                 isCompleted ? "cursor-not-allowed" : "cursor-pointer hover:opacity-80"
//               } transition-all duration-200 min-w-[110px] text-center`}
//             >
//               {currentStatus} {!isCompleted && "▼"}
//             </button>

//             {!isCompleted && isOpen && (
//               <div className="absolute top-full mt-1 left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[140px] py-1">
//                 {statuses.map((s) => (
//                   <button
//                     key={s}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       toggleStatus(quote._id, s);
//                       setIsOpen(false);
//                     }}
//                     className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
//                       s === currentStatus ? "bg-gray-50 font-medium" : ""
//                     }`}
//                   >
//                     {s}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     );
//   };

//   if (loadingQuotes && activeTab === "quotes") {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-slate-600">Loading dashboard...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
//       {/* Header */}
//       <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
//         <div className="max-w-7xl mx-auto px-6 py-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
//                 Request a Quote & Hide Pricing
//               </h1>
//               <p className="text-slate-600 mt-1 text-sm">
//                 Request a quote to get customized pricing tailored to your needs.
//               </p>
//             </div>
//             <div className="flex items-center gap-4 bg-white rounded-2xl px-6 py-4 shadow-sm border border-slate-200/60">
//               <div className="text-right">
//                 <p className="font-semibold text-slate-900 text-sm">Enable plugin</p>
//               </div>
//               <button
//                 onClick={() => setPluginEnabled(!pluginEnabled)}
//                 className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
//                   pluginEnabled ? "bg-gradient-to-r from-green-500 to-green-600" : "bg-slate-300"
//                 }`}
//               >
//                 <span
//                   className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
//                     pluginEnabled ? "translate-x-6" : "translate-x-0"
//                   }`}
//                 />
//               </button>
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Main content */}
//       <main className="max-w-7xl mx-auto px-6 py-8">
//         {/* Setup Steps Card */}
//         <div className="bg-white rounded-2xl p-6 shadow mb-10">
//           <h2 className="text-2xl font-semibold mb-6">Set up Request Quote</h2>
//           <div className="space-y-4">
//             {[
//               { text: "1. Activate Free Trial", completed: true },
//               { text: "2. Customize Form", action: () => dashboard.navigate({ pageId: "3f99a2ad-ecb1-46d9-a512-53f271a37088" }) },
//               { text: "3. Customize Button", action: () => alert("Coming soon") },
//               { text: "4. Assign Placement", action: () => alert("Coming soon") },
//               { text: "5. Enable/Disable Quote for Products", action: () => setActiveTab("products") },
//               { text: "6. Enable Plugin", action: () => setPluginEnabled(true) },
//               { text: "7. Preview", action: () => alert("Preview mode") },
//             ].map((step, i) => (
//               <div
//                 key={i}
//                 className={`flex items-center justify-between h-16 px-6 border-2 rounded-xl transition-all ${
//                   step.completed
//                     ? "border-gray-300 bg-gray-50"
//                     : "border-gray-300 hover:border-blue-400 cursor-pointer"
//                 }`}
//                 onClick={step.action}
//               >
//                 <span className={`text-base font-medium ${step.completed ? "line-through text-gray-500" : ""}`}>
//                   {step.text}
//                 </span>
//                 {!step.completed && (
//                   <button className="rounded-full bg-blue-600 text-white px-6 py-2 text-sm hover:bg-blue-700">
//                     Go
//                   </button>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Tabs + Content */}
//         <div className="bg-white rounded-3xl shadow-xl border border-slate-200/60 overflow-hidden">
//           <div className="p-8">
//             <div className="mb-8 border-b border-slate-200">
//               <div className="flex gap-8">
//                 <button
//                   onClick={() => setActiveTab("quotes")}
//                   className={`pb-4 px-1 font-medium text-sm border-b-2 ${
//                     activeTab === "quotes"
//                       ? "border-blue-600 text-blue-600"
//                       : "border-transparent text-slate-600 hover:text-slate-900"
//                   }`}
//                 >
//                   Quote Requests
//                 </button>
//                 <button
//                   onClick={() => setActiveTab("products")}
//                   className={`pb-4 px-1 font-medium text-sm border-b-2 ${
//                     activeTab === "products"
//                       ? "border-blue-600 text-blue-600"
//                       : "border-transparent text-slate-600 hover:text-slate-900"
//                   }`}
//                 >
//                   Enable Quote on Products
//                 </button>
//               </div>
//             </div>

//             {activeTab === "quotes" && (
//               <div>
//                 {/* Stats Cards */}
//                 <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-10">
//                   <div className="bg-white rounded-xl border p-6 text-center">
//                     <div className="text-5xl font-bold text-slate-900 mb-2">{quotes.length}</div>
//                     <div className="text-sm text-slate-600">Total Quote Requests</div>
//                   </div>
//                   <div className="md:col-span-4 bg-white rounded-xl border p-6">
//                     <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
//                       <div className="text-center border-l border-slate-200 pl-6">
//                         <div className="text-5xl font-bold text-slate-900 mb-2">{pending}</div>
//                         <div className="text-sm text-blue-600 flex items-center justify-center gap-2">
//                           <span className="w-3 h-3 rounded-full bg-blue-500"></span> Pending
//                         </div>
//                       </div>
//                       <div className="text-center border-l border-slate-200 pl-6">
//                         <div className="text-5xl font-bold text-slate-900 mb-2">{progressQuotes}</div>
//                         <div className="text-sm text-blue-600 flex items-center justify-center gap-2">
//                           <span className="w-3 h-3 rounded-full bg-blue-500"></span> In Progress
//                         </div>
//                       </div>
//                       <div className="text-center border-l border-slate-200 pl-6">
//                         <div className="text-5xl font-bold text-slate-900 mb-2">{onHold}</div>
//                         <div className="text-sm text-amber-600 flex items-center justify-center gap-2">
//                           <span className="w-3 h-3 rounded-full bg-amber-500"></span> On Hold
//                         </div>
//                       </div>
//                       <div className="text-center border-l border-slate-200 pl-6">
//                         <div className="text-5xl font-bold text-slate-900 mb-2">{completedQuotes}</div>
//                         <div className="text-sm text-emerald-600 flex items-center justify-center gap-2">
//                           <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Completed
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Quotes Table */}
//                 <div className="flex items-center justify-between mb-6">
//                   <h3 className="text-xl font-bold text-slate-900">Requested Quotes</h3>
//                   <div className="relative w-64">
//                     <input
//                       type="text"
//                       placeholder="Search by name, email, product..."
//                       value={searchTerm}
//                       onChange={(e) => setSearchTerm(e.target.value)}
//                       className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <svg className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                     </svg>
//                   </div>
//                 </div>

//                 {loadingQuotes ? (
//                   <div className="text-center py-12">
//                     <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//                     <p>Loading quotes...</p>
//                   </div>
//                 ) : filteredQuotes.length === 0 ? (
//                   <div className="text-center py-12 text-slate-500">
//                     No quotes found matching your search.
//                   </div>
//                 ) : (
//                   <div className="overflow-x-auto">
//                     <table className="w-full min-w-max">
//                       <thead className="bg-slate-50">
//                         <tr>
//                           <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase">Date</th>
//                           <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase">Product</th>
//                           <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase">Customer</th>
//                           <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase">Contact</th>
//                           <th className="px-6 py-4 text-center text-xs font-semibold text-slate-700 uppercase">Status</th>
//                           <th className="px-6 py-4 text-center text-xs font-semibold text-slate-700 uppercase">Actions</th>
//                         </tr>
//                       </thead>
//                       <tbody className="divide-y divide-slate-200">
//                         {filteredQuotes.map((quote) => (
//                           <tr
//                             key={quote._id}
//                             onClick={() => {
//                               setSelectedQuote(quote);
//                               setRemark(quote.remark || "");
//                               setShowDetailModal(true);
//                             }}
//                             className="hover:bg-slate-50 cursor-pointer transition-colors"
//                           >
//                             <td className="px-6 py-4 text-sm">
//                               {quote._createdDate ? new Date(quote._createdDate).toLocaleDateString() : "—"}
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="font-medium">{quote.productDetails?.name || "—"}</div>
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="font-medium">{quote.name || "—"}</div>
//                             </td>
//                             <td className="px-6 py-4 text-sm">
//                               {quote.email || "—"}<br />
//                               {quote.phone || "—"}
//                             </td>
//                             <td className="px-6 py-4 text-center">
//                               <StatusDropdown quote={quote} />
//                             </td>
//                             <td className="px-6 py-4 text-center">
//                               <button
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   setSelectedQuote(quote);
//                                   setRemark(quote.remark || "");
//                                   setShowDetailModal(true);
//                                 }}
//                                 className="text-blue-600 hover:text-blue-800 mr-3"
//                               >
//                                 View
//                               </button>
//                               <button
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   setQuoteToDelete(quote._id);
//                                   setShowConfirm(true);
//                                 }}
//                                 className="text-red-600 hover:text-red-800"
//                               >
//                                 Delete
//                               </button>
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </div>
//             )}

//             {activeTab === "products" && (
//               <div>
//                 {/* Bulk modal */}
//                 {showBulkActionModal && (
//                   <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//                     <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
//                       <h3 className="text-xl font-bold mb-4">Bulk Action</h3>
//                       <p className="mb-6">
//                         {selectedProducts.length} product(s) selected.<br />
//                         What would you like to do?
//                       </p>
//                       <div className="flex gap-4 justify-end">
//                         <button
//                           className="px-6 py-2 border rounded-lg hover:bg-gray-50"
//                           onClick={() => setShowBulkActionModal(false)}
//                           disabled={bulkActionLoading}
//                         >
//                           Cancel
//                         </button>
//                         <button
//                           className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
//                           onClick={() => handleBulkAction(false)}
//                           disabled={bulkActionLoading}
//                         >
//                           {bulkActionLoading ? "Disabling..." : "Disable All"}
//                         </button>
//                         <button
//                           className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
//                           onClick={() => handleBulkAction(true)}
//                           disabled={bulkActionLoading}
//                         >
//                           {bulkActionLoading ? "Enabling..." : "Enable All"}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 <h2 className="text-2xl font-bold mb-2">Enable Quote Request on Products</h2>
//                 <p className="text-slate-600 mb-6">Choose which products should show the "Request a Quote" option instead of price/add-to-cart.</p>

//                 {loadingProducts ? (
//                   <div className="text-center py-12">Loading products...</div>
//                 ) : products.length === 0 ? (
//                   <div className="text-center py-12 text-slate-500">
//                     No products found in your store.
//                   </div>
//                 ) : (
//                   <>
//                     {/* Table header */}
//                     <div className="bg-slate-800 text-white rounded-t-lg">
//                       <div className="grid grid-cols-12 gap-4 px-6 py-4 font-medium">
//                         <div className="col-span-1 flex justify-center">
//                           <input
//                             type="checkbox"
//                             checked={selectAllChecked}
//                             onChange={(e) => {
//                               const checked = e.target.checked;
//                               setSelectAllChecked(checked);
//                               if (checked) {
//                                 setSelectedProducts(paginatedProducts.map(p => p._id));
//                               } else {
//                                 setSelectedProducts([]);
//                               }
//                             }}
//                           />
//                         </div>
//                         <div className="col-span-5">Product</div>
//                         <div className="col-span-3 text-center">Request Quote</div>
//                         <div className="col-span-3 text-center">Hide Price</div>
//                       </div>
//                     </div>

//                     {/* Rows */}
//                     {paginatedProducts.map((product) => {
//                       const isQuoteEnabled = !!productSelections[product._id];
//                       const isPriceHidden = !!productStatus[product._id];
//                       const imageUrl = getProductImageUrl(product.media?.main?.image);

//                       return (
//                         <div
//                           key={product._id}
//                           className="grid grid-cols-12 gap-4 px-6 py-4 border-b hover:bg-slate-50 items-center"
//                         >
//                           <div className="col-span-1 flex justify-center">
//                             <input
//                               type="checkbox"
//                               checked={selectedProducts.includes(product._id)}
//                               onChange={(e) => {
//                                 if (e.target.checked) {
//                                   setSelectedProducts([...selectedProducts, product._id]);
//                                 } else {
//                                   setSelectedProducts(selectedProducts.filter(id => id !== product._id));
//                                 }
//                               }}
//                             />
//                           </div>
//                           <div className="col-span-5 flex items-center gap-4">
//                             {imageUrl && (
//                               <img src={imageUrl} alt={product.name} className="w-12 h-12 object-cover rounded" />
//                             )}
//                             <span className="font-medium">{product.name}</span>
//                           </div>
//                           <div className="col-span-3 flex justify-center">
//                             <label className="relative inline-flex items-center cursor-pointer">
//                               <input
//                                 type="checkbox"
//                                 className="sr-only peer"
//                                 checked={isQuoteEnabled}
//                                 onChange={async () => {
//                                   const enable = !isQuoteEnabled;
//                                   try {
//                                     await toggleProductSelection({
//                                       id: product._id,
//                                       name: product.name,
//                                       enable,
//                                     });
//                                     setProductSelections(prev => ({ ...prev, [product._id]: enable }));
//                                     dashboard.showToast({
//                                       message: `Quote request ${enable ? "enabled" : "disabled"}`,
//                                       type: "success",
//                                     });
//                                   } catch (err) {
//                                     dashboard.showToast({ message: "Update failed", type: "error" });
//                                   }
//                                 }}
//                               />
//                               <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
//                             </label>
//                           </div>
//                           <div className="col-span-3 flex justify-center">
//                             <label className="relative inline-flex items-center cursor-pointer">
//                               <input
//                                 type="checkbox"
//                                 className="sr-only peer"
//                                 checked={isPriceHidden}
//                                 onChange={async () => {
//                                   const enable = !isPriceHidden;
//                                   try {
//                                     await saveProducts({
//                                       id: product._id,
//                                       name: product.name,
//                                       enable,
//                                     });
//                                     setProductStatus(prev => ({ ...prev, [product._id]: enable }));
//                                     dashboard.showToast({
//                                       message: `Price hidden ${enable ? "enabled" : "disabled"}`,
//                                       type: "success",
//                                     });
//                                   } catch (err) {
//                                     dashboard.showToast({ message: "Update failed", type: "error" });
//                                   }
//                                 }}
//                               />
//                               <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gray-600"></div>
//                             </label>
//                           </div>
//                         </div>
//                       );
//                     })}

//                     {/* Pagination */}
//                     {totalProductPages > 1 && (
//                       <div className="flex justify-center gap-4 mt-8">
//                         <button
//                           className="px-6 py-2 border rounded disabled:opacity-50"
//                           disabled={productPage === 1}
//                           onClick={() => setProductPage(p => p - 1)}
//                         >
//                           Previous
//                         </button>
//                         <span className="py-2">
//                           Page {productPage} of {totalProductPages}
//                         </span>
//                         <button
//                           className="px-6 py-2 border rounded disabled:opacity-50"
//                           disabled={productPage === totalProductPages}
//                           onClick={() => setProductPage(p => p + 1)}
//                         >
//                           Next
//                         </button>
//                       </div>
//                     )}
//                   </>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </main>

//       {/* Quote Detail Modal */}
//       {showDetailModal && selectedQuote && (
//         <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
//             <div className="p-6 border-b flex justify-between items-center bg-gray-50">
//               <h2 className="text-2xl font-bold">Quote Details</h2>
//               <button onClick={() => setShowDetailModal(false)} className="text-2xl">&times;</button>
//             </div>

//             <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
//               {/* Customer & Message */}
//               <div className="space-y-6">
//                 <div className="border rounded-lg p-5">
//                   <h3 className="font-bold mb-4">Customer Information</h3>
//                   <div className="grid grid-cols-2 gap-4 text-sm">
//                     <div><strong>Name:</strong> {selectedQuote.name || "—"}</div>
//                     <div><strong>Email:</strong> {selectedQuote.email || "—"}</div>
//                     <div><strong>Phone:</strong> {selectedQuote.phone || "—"}</div>
//                     <div><strong>Country:</strong> {selectedQuote.country || "—"}</div>
//                     {selectedQuote.company && <div><strong>Company:</strong> {selectedQuote.company}</div>}
//                   </div>
//                 </div>

//                 <div className="border rounded-lg p-5">
//                   <h3 className="font-bold mb-3">Message</h3>
//                   <p className="text-gray-700 whitespace-pre-wrap">{selectedQuote.message || "No message provided."}</p>
//                 </div>
//               </div>

//               {/* Status & Remark */}
//               <div className="space-y-6">
//                 <div className="border rounded-lg p-5">
//                   <h3 className="font-bold mb-4">Status</h3>
//                   <select
//                     value={selectedQuote.status || "Pending"}
//                     onChange={(e) => toggleStatus(selectedQuote._id, e.target.value)}
//                     disabled={selectedQuote.status === "Completed" || updatingIds.has(selectedQuote._id)}
//                     className="w-full p-3 border rounded bg-white"
//                   >
//                     <option value="Pending">Pending</option>
//                     <option value="On Hold">On Hold</option>
//                     <option value="On Progress">On Progress</option>
//                     <option value="Completed">Completed</option>
//                   </select>
//                 </div>

//                 <div className="border rounded-lg p-5">
//                   <h3 className="font-bold mb-3">Remark / Internal Note</h3>
//                   {selectedQuote.remark && (
//                     <div className="bg-gray-50 p-3 rounded mb-3 relative">
//                       {selectedQuote.remark}
//                       <button
//                         onClick={handleDeleteRemark}
//                         className="absolute top-2 right-2 text-red-600 hover:text-red-800 text-sm"
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   )}
//                   <textarea
//                     value={remark}
//                     onChange={(e) => setRemark(e.target.value)}
//                     placeholder="Add internal note or remark..."
//                     className="w-full p-3 border rounded min-h-[100px]"
//                   />
//                   <div className="mt-3 flex justify-end">
//                     <button
//                       onClick={handleSaveRemark}
//                       disabled={!remark.trim() || isSavingRemark}
//                       className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
//                     >
//                       {isSavingRemark ? "Saving..." : "Save Remark"}
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Delete Confirmation */}
//       {showConfirm && (
//         <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
//           <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
//             <h3 className="text-xl font-bold mb-4">Delete Quote?</h3>
//             <p className="mb-6 text-slate-600">
//               This action cannot be undone.
//             </p>
//             <div className="flex justify-end gap-4">
//               <button
//                 onClick={() => setShowConfirm(false)}
//                 className="px-6 py-2 border rounded hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => {
//                   if (quoteToDelete) {
//                     handleDelete(quoteToDelete);
//                     setShowConfirm(false);
//                     setQuoteToDelete(null);
//                   }
//                 }}
//                 className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
//               >
//                 Yes, Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CombinedDashboard;