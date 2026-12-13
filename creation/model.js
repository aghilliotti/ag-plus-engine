// The browser decides whether a download requires user activation. Invoke
// create before any asynchronous discovery and always release the session.
export async function constrainedResponse(instruction, schema, signal) {
  if (!globalThis.LanguageModel) throw Error("No local language model");
  const session = await globalThis.LanguageModel.create({ signal });
  try {
    signal?.throwIfAborted();
    const reply = await session.prompt(instruction, {
      responseConstraint: schema,
      signal,
    });
    signal?.throwIfAborted();
    if (typeof reply !== "string" || reply.length > 2048)
      throw Error("Unexpected model response");
    return JSON.parse(reply);
  } finally {
    session.destroy();
  }
}
