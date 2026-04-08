interface Env {
  TARGET_ENDPOINT_URL: string;
}

interface InboundEmailMessage {
  from: string;
  to: string;
  headers: Headers;
  raw: ReadableStream<Uint8Array>;
  rawSize: number;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

export default {
  async email(message: InboundEmailMessage, env: Env, _ctx: unknown): Promise<void> {
    const endpointUrl = env.TARGET_ENDPOINT_URL?.trim();
    if (!endpointUrl) {
      throw new Error("Missing required secret binding: TARGET_ENDPOINT_URL");
    }

    const rawEmailBuffer = await new Response(message.raw).arrayBuffer();
    const rawEmailBase64 = arrayBufferToBase64(rawEmailBuffer);

    const payload = {
      targetAddress: message.to,
      email: {
        to: message.to,
        from: message.from,
        rawSize: message.rawSize,
        headers: {
          subject: message.headers.get("subject"),
          date: message.headers.get("date"),
          messageId: message.headers.get("message-id"),
          contentType: message.headers.get("content-type"),
        },
        rawBase64: rawEmailBase64,
      },
    };

    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error(
        `Failed to POST email payload (${response.status} ${response.statusText}): ${responseBody}`,
      );
    }
  },
};
