
import { storageBucket } from "./config/firebase";

async function testFirebase() {
  try {
    const [exists] = await storageBucket.exists();

    console.log("Firebase Storage connected!");
    console.log("Bucket:", storageBucket.name);
    console.log("Bucket exists:", exists);
  } catch (error) {
    console.error("Firebase connection failed:", error);
    process.exitCode = 1;
  }
}

testFirebase();
