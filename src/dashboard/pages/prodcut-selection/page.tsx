import React, { useEffect, useState } from "react";
import {
  Page,
  WixDesignSystemProvider,
  Box,
  Text,
  Button,
  Table,
  IconButton,
  Card,
} from "@wix/design-system";
import "@wix/design-system/styles.global.css";
import * as Icons from "@wix/wix-ui-icons-common";
import { dashboard } from "@wix/dashboard";

import {
  loadProducts,
  getProductSelections,
  toggleProductSelection,
} from "../../../backend/crud-quotes.web";

const PRODUCTS_PER_PAGE = 12;

// Helper to generate a working thumbnail URL (uses Wix's fit transformation)
const getProductImageUrl = (imageString?: string, width = 80, height = 80): string | undefined => {
  if (!imageString || !imageString.startsWith("wix:image://v1/")) {
    return undefined;
  }

  const match = imageString.match(/wix:image:\/\/v1\/([^/]+)\/([^#]+)#/);
  if (!match) return undefined;

  const uploadId = match[1];
  const filename = match[2];

  // Use Wix's built-in transformation endpoint – this often bypasses 403 issues for thumbnails
  return `https://static.wixstatic.com/media/${uploadId}/v1/fit/w_${width},h_${height},al_c,q_80/${filename}`;
};

const ProductManagementPage = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [productSelections, setProductSelections] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const productsRes = await loadProducts();
        setProducts(Array.isArray(productsRes) ? productsRes : []);
        console.log("Products loaded:", productsRes);

        const selRes = await getProductSelections();
        if (selRes.success) {
          setProductSelections(selRes.selections || {});
        }
      } catch (err) {
        console.error(err);
        dashboard.showToast({
          message: "Failed to load product data",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const paginatedProducts = products.slice(
    (page - 1) * PRODUCTS_PER_PAGE,
    page * PRODUCTS_PER_PAGE
  );

  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="Product Visibility"
          subtitle="Control which products appear in the quote form"
          actionsBar={
            <Button
              priority="secondary"
              prefixIcon={<Icons.ChevronLeft />}
              onClick={() =>
                dashboard.navigate({
                  pageId: "a495a831-9243-4d10-a4d1-afc9c5fd596c",
                })
              }
            >
              Back to Quotes
            </Button>
          }
        />

        <Page.Content>
          <Box
            direction="horizontal"
            gap="SP4"
            align="center"
            marginBottom="SP4"
            padding="SP3"
            style={{ backgroundColor: "#f8fafc", borderRadius: 8 }}
          >
            <Box direction="horizontal" gap="SP2" align="center">
              <Text>Total products:</Text>
              <Text weight="bold">{products.length}</Text>
            </Box>

            <Box direction="horizontal" gap="SP2" align="center">
              <div
                style={{
                  width: 10,
                  height: 10,
                  backgroundColor: "#10b981",
                  borderRadius: "50%",
                }}
              />
              <Text>Enabled:</Text>
              <Text weight="bold" style={{ color: "#059669" }}>
                {Object.values(productSelections).filter(Boolean).length}
              </Text>
            </Box>

            <Box direction="horizontal" gap="SP2" align="center">
              <div
                style={{
                  width: 10,
                  height: 10,
                  backgroundColor: "#9ca3af",
                  borderRadius: "50%",
                }}
              />
              <Text>Disabled:</Text>
              <Text weight="bold" style={{ color: "#6b7280" }}>
                {products.length - Object.values(productSelections).filter(Boolean).length}
              </Text>
            </Box>
          </Box>

          {loading ? (
            <Box padding="SP10" align="center">
              <Text>Loading products...</Text>
            </Box>
          ) : products.length === 0 ? (
            <Card>
              <Box padding="SP10" align="center" direction="vertical" gap="SP2">
                <Text>No products found in your store.</Text>
                <Text size="small" secondary>
                  Make sure you have products published in your Wix Stores catalog.
                </Text>
              </Box>
            </Card>
          ) : (
            <>
              <Card>
                <Table
                  data={paginatedProducts.map((p) => ({
                    ...p,
                    isEnabled: !!productSelections[p._id],
                  }))}
                  columns={[
                    {
                      title: "Product",
                      render: (row) => {
                        const imageUrl = getProductImageUrl(row.media?.main?.image, 60, 60);

                        return (
                          <Box direction="horizontal" align="center" gap="SP3">
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                backgroundColor: row.isEnabled ? "#10b981" : "#d1d5db",
                              }}
                            />

                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={row.name}
                                style={{
                                  width: 40,
                                  height: 40,
                                  objectFit: "cover",
                                  borderRadius: 4,
                                  flexShrink: 0,
                                  backgroundColor: "#f3f4f6",
                                }}
                                onError={(e) => {
                                  // Hide broken image and show placeholder
                                  (e.target as HTMLImageElement).style.display = "none";
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: 40,
                                  height: 40,
                                  backgroundColor: "#e5e7eb",
                                  borderRadius: 4,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <Icons.Image size={20} />
                              </div>
                            )}

                            <Text weight="normal">{row.name}</Text>
                          </Box>
                        );
                      },
                      width: "60%", // Slightly wider to accommodate image
                    },
                    {
                      title: "Status",
                      render: (row) => (
                        <div
                          style={{
                            padding: "6px 14px",
                            borderRadius: 999,
                            backgroundColor: row.isEnabled ? "#d1fae5" : "#f3f4f6",
                            display: "inline-block",
                          }}
                        >
                          <Text
                            size="small"
                            style={{ color: row.isEnabled ? "#065f46" : "#374151" }}
                          >
                            {row.isEnabled ? "Visible in Quote Form" : "Hidden"}
                          </Text>
                        </div>
                      ),
                      width: "25%",
                    },
                    {
                      title: "Action",
                      render: (row) => (
                        <Button
                          size="small"
                          priority={row.isEnabled ? "secondary" : "primary"}
                          skin={row.isEnabled ? "standard" : "destructive"}
                          onClick={async () => {
                            const enable = !row.isEnabled;
                            try {
                              await toggleProductSelection({
                                id: row._id,
                                name: row.name,
                                enable,
                              });
                              setProductSelections((prev) => ({
                                ...prev,
                                [row._id]: enable,
                              }));
                              dashboard.showToast({
                                message: `Product ${enable ? "enabled" : "disabled"}`,
                                type: "success",
                              });
                            } catch (err) {
                              dashboard.showToast({
                                message: "Failed to update",
                                type: "error",
                              });
                            }
                          }}
                        >
                          {row.isEnabled ? "Hide" : "Show"}
                        </Button>
                      ),
                      width: "15%",
                    },
                  ]}
                />
              </Card>

              {totalPages > 1 && (
                <Box
                  direction="horizontal"
                  gap="SP4"
                  align="center"
                  marginTop="SP5"
                >
                  <Button
                    size="small"
                    priority="secondary"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>

                  <Text size="small" secondary>
                    Page {page} of {totalPages}
                  </Text>

                  <Button
                    size="small"
                    priority="secondary"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </Box>
              )}
            </>
          )}
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default ProductManagementPage;