// import React, { type FC, useEffect } from 'react';
// import { dashboard } from '@wix/dashboard';
// import {
//   Button,
//   EmptyState,
//   Image,
//   Page,
//   TextButton,
//   WixDesignSystemProvider,
// } from '@wix/design-system';
// import '@wix/design-system/styles.global.css';
// import * as Icons from '@wix/wix-ui-icons-common';
// import wixLogo from './wix_logo.svg';
// import { getQuotes } from '../../backend/quote-api.web';



// const Index: FC = () => {
  
//   return (
//     <WixDesignSystemProvider features={{ newColorsBranding: true }}>
//       <Page>
//         <Page.Header
//           title="Dashboard Page"
//           subtitle="Add management capabilities to your app."
//           actionsBar={
//             <Button
//               onClick={() => {
//                 // Replace 'YOUR_MODAL_ID' with your actual modal ID
//                 dashboard.openModal('447ca6ad-c9f6-4f37-835d-d67b7b2f445b');
//               }}
//               prefixIcon={<Icons.Add />}
//             >
//               Add
//             </Button>
//           }
//         />
//         <Page.Content>
//           <EmptyState
//             image={
//               <Image fit="contain" height="100px" src={wixLogo} transparent />
//             }
//             title="Start editing this dashboard page"
//             subtitle="Learn how to work with dashboard pages and how to add functionality to them using Wix APIs."
//             skin="page"
//           >
//             <TextButton
//               as="a"
//               href="https://dev.wix.com/docs/build-apps/develop-your-app/frameworks/wix-cli/supported-extensions/dashboard-extensions/dashboard-pages/add-dashboard-page-extensions-with-the-cli#add-dashboard-page-extensions-with-the-cli"
//               target="_blank"
//               prefixIcon={<Icons.ExternalLink />}
//             >
//               Dashboard pages documentation
//             </TextButton>
//           </EmptyState>
//         </Page.Content>
//       </Page>
//     </WixDesignSystemProvider>
//   );
// };

// export default Index;




import React, { type FC, useEffect } from 'react';
import { dashboard } from '@wix/dashboard';
import {
  Button,
  EmptyState,
  Image,
  Page,
  TextButton,
  WixDesignSystemProvider,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';
import * as Icons from '@wix/wix-ui-icons-common';
import wixLogo from './wix_logo.svg';
import { getQuotes } from '../../backend/quote-api.web';

const Index: FC = () => {
  // ✅ Hook inside the component
  useEffect(() => {
    async function triggerQuotes() {
      try {
        const response = await getQuotes(); 
        console.log("Quotes fetched:", response);
      } catch (err) {
        console.error("Error triggering getQuotes:", err);
      }
    }
    triggerQuotes();
  }, []);

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="Dashboard Page"
          subtitle="Add management capabilities to your app."
          actionsBar={
            <Button
              onClick={() => {
                dashboard.openModal('447ca6ad-c9f6-4f37-835d-d67b7b2f445b');
              }}
              prefixIcon={<Icons.Add />}
            >
              Add
            </Button>
          }
        />
        <Page.Content>
          <EmptyState
            image={<Image fit="contain" height="100px" src={wixLogo} transparent />}
            title="Start editing this dashboard page"
            subtitle="Learn how to work with dashboard pages and how to add functionality to them using Wix APIs."
            skin="page"
          >
            <TextButton
              as="a"
              href="https://dev.wix.com/docs/build-apps/develop-your-app/frameworks/wix-cli/supported-extensions/dashboard-extensions/dashboard-pages/add-dashboard-page-extensions-with-the-cli#add-dashboard-page-extensions-with-the-cli"
              target="_blank"
              prefixIcon={<Icons.ExternalLink />}
            >
              Dashboard pages documentation
            </TextButton>
          </EmptyState>
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default Index;
