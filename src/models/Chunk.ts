import mongoose, { Schema } from "mongoose";

const ChunkSchema = new Schema({
    text: {
        type: String,
        required: true,
    },
    source: {
        type: String,
        required: true,
    },
    chunkIndex: {
        type: Number,
        required: true,
    },
    embedding: {
        type: [Number],
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export const ChunkModel = mongoose.models.Chunk || mongoose.model("Chunk", ChunkSchema);
