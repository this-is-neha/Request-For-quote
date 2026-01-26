import React, { type FC, useState } from "react";
import { dashboard } from "@wix/dashboard";
import {
  Button,
  Page,
  WixDesignSystemProvider,
  Card,
  Text,
  Box,
  ToggleSwitch,
} from "@wix/design-system";
// import "@wix/design-system/styles.global.css";
import * as Icons from "@wix/wix-ui-icons-common";
import "../../main.css";
import {
  createButtonImplementationCollection,
  createPluginSlotCollection,
  createProductSelectionCollection,
  createQuoteDesignFormConfigCollection,
  createQuoteFormConfigCollection,
  createQuotesCollection,
} from "../../backend/crud-quotes.web";
const Index: FC = () => {
  const [pluginEnabled, setPluginEnabled] = useState(true);
  const [completedSteps, setCompletedSteps] = useState({
    products: false,
    button: false,
    settings: false,
  });

  (createButtonImplementationCollection(),
    createProductSelectionCollection(),
    createQuoteDesignFormConfigCollection(),
    createQuoteFormConfigCollection(),
    createQuotesCollection(),
    createPluginSlotCollection());
  const totalSteps = 3;
  const completed = Object.values(completedSteps).filter(Boolean).length;
  const progress = (completed / totalSteps) * 100;

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="Quote Request System"
          subtitle="Set up your quote request form to capture customer inquiries and manage quotes efficiently"
        />

        <Page.Content>
          <Box direction="vertical" gap="SP5" padding="SP5" maxWidth="1200px">
            <Box
              direction="horizontal"
              gap="SP3"
              align="center"
              style={{ justifyContent: "space-between" }}
            >
              <div>
                <h1 className="text-8xl text-red-800 ">Neha</h1>
              </div>
              <Box direction="vertical" gap="SP1">
                <Text weight="bold">Enable Plugin</Text>
                <Text size="small" secondary>
                  Turn on the quote request system for your store
                </Text>
              </Box>
              <ToggleSwitch
                checked={pluginEnabled}
                onChange={() => setPluginEnabled(!pluginEnabled)}
              />
            </Box>

            <Card>
              <Box padding="SP5" direction="vertical" gap="SP4">
                <Box
                  style={{
                    width: "100%",
                    height: "8px",
                    backgroundColor: "#e5e7eb",
                    borderRadius: "999px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${progress}%`,
                      height: "100%",
                      backgroundColor: "#3b82f6",
                      transition: "width 0.3s ease",
                      borderRadius: "999px",
                    }}
                  />
                </Box>

                <Box direction="vertical" gap="SP3" marginTop="SP3">
                  <Box
                    padding="SP4"
                    direction="horizontal"
                    gap="SP4"
                    align="center"
                    style={{
                      justifyContent: "space-between",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      backgroundColor: completedSteps.products
                        ? "#f0fdf4"
                        : "#fff",
                    }}
                  >
                    <Box direction="horizontal" gap="SP3" align="center">
                      <Box
                        style={{
                          minWidth: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          backgroundColor: completedSteps.products
                            ? "#10b981"
                            : "#e5e7eb",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: completedSteps.products ? "#fff" : "#6b7280",
                          fontWeight: "bold",
                          fontSize: "14px",
                        }}
                      >
                        {completedSteps.products ? "✓" : "1"}
                      </Box>
                      <Box direction="vertical" gap="SP1">
                        <Text weight="bold">Configure Product Visibility</Text>
                        <Text size="small" secondary>
                          Select which products customers can request quotes for
                        </Text>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      priority={
                        completedSteps.products ? "secondary" : "primary"
                      }
                      onClick={() => {
                        dashboard.navigate({
                          pageId: "5257be90-f601-48c3-ac98-3b6ba51bfb1d",
                        });
                        setCompletedSteps({
                          ...completedSteps,
                          products: true,
                        });
                      }}
                    >
                      {completedSteps.products
                        ? "Manage Products"
                        : "Configure Products"}
                    </Button>
                  </Box>

                  <Box
                    padding="SP4"
                    direction="horizontal"
                    gap="SP4"
                    align="center"
                    style={{
                      justifyContent: "space-between",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      backgroundColor: completedSteps.button
                        ? "#f0fdf4"
                        : "#fff",
                    }}
                  >
                    <Box direction="horizontal" gap="SP3" align="center">
                      <Box
                        style={{
                          minWidth: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          backgroundColor: completedSteps.button
                            ? "#10b981"
                            : "#e5e7eb",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: completedSteps.button ? "#fff" : "#6b7280",
                          fontWeight: "bold",
                          fontSize: "14px",
                        }}
                      >
                        {completedSteps.button ? "✓" : "2"}
                      </Box>
                      <Box direction="vertical" gap="SP1">
                        <Text weight="bold">Customize Quote Button</Text>
                        <Text size="small" secondary>
                          Design the appearance of your quote request button
                        </Text>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      priority={completedSteps.button ? "secondary" : "primary"}
                      onClick={() => {
                        dashboard.navigate({
                          pageId: "64dde17a-33f4-436c-96bb-b2ed0c411581",
                        });
                        setCompletedSteps({ ...completedSteps, button: true });
                      }}
                    >
                      {completedSteps.button
                        ? "Edit Button"
                        : "Customize Button"}
                    </Button>
                  </Box>

                  <Box
                    padding="SP4"
                    direction="horizontal"
                    gap="SP4"
                    align="center"
                    style={{
                      justifyContent: "space-between",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      backgroundColor: completedSteps.settings
                        ? "#f0fdf4"
                        : "#fff",
                    }}
                  >
                    <Box direction="horizontal" gap="SP3" align="center">
                      <Box
                        style={{
                          minWidth: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          backgroundColor: completedSteps.settings
                            ? "#10b981"
                            : "#e5e7eb",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: completedSteps.settings ? "#fff" : "#6b7280",
                          fontWeight: "bold",
                          fontSize: "14px",
                        }}
                      >
                        {completedSteps.settings ? "✓" : "3"}
                      </Box>
                      <Box direction="vertical" gap="SP1">
                        <Text weight="bold">View Quotes Table</Text>
                        <Text size="small" secondary>
                          View and manage all incoming quote requests
                        </Text>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      priority={
                        completedSteps.settings ? "secondary" : "primary"
                      }
                      onClick={() => {
                        dashboard.navigate({
                          pageId: "bd9cefd5-6df1-415f-a4a1-81b22e4ad6f2",
                        });
                        setCompletedSteps({
                          ...completedSteps,
                          settings: true,
                        });
                      }}
                    >
                      {completedSteps.settings
                        ? "View Table"
                        : "Open Quotes Table"}
                    </Button>
                  </Box>

                  <Box
                    padding="SP4"
                    direction="horizontal"
                    gap="SP4"
                    align="center"
                    style={{
                      justifyContent: "space-between",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      backgroundColor: completedSteps.settings
                        ? "#f0fdf4"
                        : "#fff",
                    }}
                  >
                    <Box direction="horizontal" gap="SP3" align="center">
                      <Box
                        style={{
                          minWidth: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          backgroundColor: completedSteps.settings
                            ? "#10b981"
                            : "#e5e7eb",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: completedSteps.settings ? "#fff" : "#6b7280",
                          fontWeight: "bold",
                          fontSize: "14px",
                        }}
                      >
                        {completedSteps.settings ? "✓" : "4"}
                      </Box>
                      <Box direction="vertical" gap="SP1">
                        <Text weight="bold">Configure Quote Settings</Text>
                        <Text size="small" secondary>
                          Set up form fields and notification preferences
                        </Text>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      priority={
                        completedSteps.settings ? "secondary" : "primary"
                      }
                      onClick={() => {
                        dashboard.openModal(
                          "447ca6ad-c9f6-4f37-835d-d67b7b2f445b",
                        );
                        setCompletedSteps({
                          ...completedSteps,
                          settings: true,
                        });
                      }}
                    >
                      {completedSteps.settings
                        ? "Edit Settings"
                        : "Configure Settings"}
                    </Button>
                  </Box>
                  <Box
                    padding="SP4"
                    direction="horizontal"
                    gap="SP4"
                    align="center"
                    style={{
                      justifyContent: "space-between",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      backgroundColor: completedSteps.button
                        ? "#f0fdf4"
                        : "#fff",
                    }}
                  >
                    <Box direction="horizontal" gap="SP3" align="center">
                      <Box
                        style={{
                          minWidth: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          backgroundColor: completedSteps.button
                            ? "#10b981"
                            : "#e5e7eb",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: completedSteps.button ? "#fff" : "#6b7280",
                          fontWeight: "bold",
                          fontSize: "14px",
                        }}
                      >
                        {completedSteps.button ? "✓" : "2"}
                      </Box>
                      <Box direction="vertical" gap="SP1">
                        <Text weight="bold">Customize Quote From</Text>
                        <Text size="small" secondary>
                          Design the appearance of your quote request form
                        </Text>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      priority={completedSteps.button ? "secondary" : "primary"}
                      onClick={() => {
                        dashboard.navigate({
                          pageId: "3f99a2ad-ecb1-46d9-a512-53f271a37088",
                        });
                        setCompletedSteps({ ...completedSteps, button: true });
                      }}
                    >
                      {completedSteps.button
                        ? "Edit Button"
                        : "Customize Button"}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Card>

            <Box direction="vertical" gap="SP3">
              <Text size="medium" weight="bold">
                Quick Access
              </Text>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "16px",
                }}
              >
                <Card>
                  <Box
                    padding="SP5"
                    direction="vertical"
                    gap="SP3"
                    style={{ cursor: "pointer" }}
                    // onClick={() =>
                    //   dashboard.navigate({
                    //     pageId: "bd9cefd5-6df1-415f-a4a1-81b22e4ad6f2",
                    //   })
                    // }
                  >
                    <Box
                      direction="horizontal"
                      gap="SP3"
                      align="center"
                      style={{ justifyContent: "space-between" }}
                    >
                      <Box
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "12px",
                          backgroundColor: "#eff6ff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icons.TableChart
                          style={{ color: "#2563eb", fontSize: "24px" }}
                        />
                      </Box>
                      <Icons.ChevronRight style={{ color: "#9ca3af" }} />
                    </Box>
                    <Box direction="vertical" gap="SP2">
                      <Text weight="bold" style={{ fontSize: "16px" }}>
                        View All Quotes
                      </Text>
                      <Text size="small" secondary>
                        Manage incoming quote requests
                      </Text>
                    </Box>
                  </Box>
                </Card>

                <Card>
                  <Box
                    padding="SP5"
                    direction="vertical"
                    gap="SP3"
                    style={{ cursor: "pointer" }}
                    // onClick={() =>
                    //   dashboard.navigate({
                    //     pageId: "a495a831-9243-4d10-a4d1-afc9c5fd596c",
                    //   })
                    // }
                  >
                    <Box
                      direction="horizontal"
                      gap="SP3"
                      align="center"
                      style={{ justifyContent: "space-between" }}
                    >
                      <Box
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "12px",
                          backgroundColor: "#f0fdf4",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icons.Dashboard
                          style={{ color: "#16a34a", fontSize: "24px" }}
                        />
                      </Box>
                      <Icons.ChevronRight style={{ color: "#9ca3af" }} />
                    </Box>
                    <Box direction="vertical" gap="SP2">
                      <Text weight="bold" style={{ fontSize: "16px" }}>
                        Dashboard Overview
                      </Text>
                      <Text size="small" secondary>
                        View statistics and quick actions
                      </Text>
                    </Box>
                  </Box>
                </Card>
              </div>
            </Box>

            <Card>
              <Box padding="SP5" direction="vertical" gap="SP3">
                <Box direction="horizontal" gap="SP3" align="center">
                  <Box
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "8px",
                      backgroundColor: "#fef3c7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icons.Help
                      style={{ color: "#d97706", fontSize: "20px" }}
                    />
                  </Box>
                  <Box direction="vertical" gap="SP1">
                    <Text weight="bold">Need Help?</Text>
                    <Text size="small" secondary>
                      Check out our documentation or contact support for
                      assistance
                    </Text>
                  </Box>
                </Box>
              </Box>
            </Card>
          </Box>
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default Index;
