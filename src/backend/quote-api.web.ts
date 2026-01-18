import { items } from "@wix/data";
import { auth } from "@wix/essentials";

export async function getQuotes() {
  try {
    const elevatedQuery : any = auth.elevate(items.query);
    const result = await elevatedQuery("QuoteApp").find();
    if(!result){
      console.log("failed");
    }
    return result;
  } catch (error) {
    console.error("CMS failed", error);
    throw error;
  }
}