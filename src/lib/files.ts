import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";

function base64ToArrayBuffer(base64: string) {
  const binary = globalThis.atob ? globalThis.atob(base64) : "";
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

export async function uriToArrayBuffer(uri: string) {
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    return response.arrayBuffer();
  }

  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  return base64ToArrayBuffer(base64);
}
