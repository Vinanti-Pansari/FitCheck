const { randomUUID } = require("node:crypto");

function createOutfitStore(db, bucket) {
  return {
    async save({ userId, image, mimeType, analysis, outfitName, occasion, category, audio }) {
      const id = randomUUID();
      const ref = db.collection("fitcheck_outfit_details").doc(id);
      const file = bucket.file(`outfits/${id}`);
      const audioFile = audio ? bucket.file(`outfits/${id}/voice-note`) : null;
      let recordCreated = false;
      const filesToDelete = new Set();
      const createdAt = new Date();
      try {
        await ref.create({ outfitId: id, userId, status: "pending", createdAt });
        recordCreated = true;
        async function saveFile(target, data, contentType) {
          filesToDelete.add(target);
          try {
            await target.save(data, {
              resumable: false,
              metadata: { contentType, cacheControl: "private, no-store" },
              preconditionOpts: { ifGenerationMatch: 0 },
            });
          } catch (error) {
            if (error.code === 412 || error.code === "412") filesToDelete.delete(target);
            throw error;
          }
        }
        await saveFile(file, image, mimeType);
        if (audioFile) await saveFile(audioFile, audio.buffer, audio.mimeType);
        const outfit = {
          outfitId: id, userId, storagePath: file.name, mimeType, analysis, status: "uploaded", createdAt,
          ...(outfitName ? { outfitName } : {}),
          ...(occasion ? { occasion } : {}),
          ...(category ? { category } : {}),
          ...(audioFile ? { voiceNote: { storagePath: audioFile.name, mimeType: audio.mimeType } } : {}),
        };
        await ref.set(outfit);
        return outfit;
      } catch (error) {
        const cleanup = await Promise.allSettled([
          ...(recordCreated ? [ref.delete()] : []),
          ...Array.from(filesToDelete, (target) => target.delete({ ignoreNotFound: true })),
        ]);
        const failures = cleanup.filter((result) => result.status === "rejected");
        if (failures.length) {
          console.error(`Outfit cleanup failed for ${id}:`, failures.map((result) => result.reason));
          throw new AggregateError([error, ...failures.map((result) => result.reason)], `Failed to save outfit ${id}; cleanup incomplete`);
        }
        throw error;
      }
    },
  };
}

module.exports = { createOutfitStore };
