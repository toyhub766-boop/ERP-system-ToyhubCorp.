import "dotenv/config";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { storageBucket } from "./config/firebase";

async function testUpload() {
  const fileName = `migration-test/${randomUUID()}.txt`;
  const localFile = path.join(__dirname, "firebase-test.txt");

  try {
    fs.writeFileSync(localFile, "Toy Hub Firebase upload test");

    await storageBucket.upload(localFile, {
      destination: fileName,
      metadata: {
        contentType: "text/plain",
      },
    });

    console.log("UPLOAD SUCCESSFUL");
    console.log("Bucket:", storageBucket.name);
    console.log("File:", fileName);

    await storageBucket.file(fileName).delete();
    console.log("TEST FILE CLEANED UP");
  } catch (error) {
    console.error("UPLOAD FAILED:", error);
    process.exitCode = 1;
  } finally {
    if (fs.existsSync(localFile)) {
      fs.unlinkSync(localFile);
    }
  }
}

testUpload();