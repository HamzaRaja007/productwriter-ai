import mongoose from 'mongoose';

const generationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    source: {
      type: String,
      enum: ['single', 'bulk'],
      default: 'single',
    },
    input: {
      productName: { type: String, required: true, trim: true },
      category: { type: String, default: '', trim: true },
      keyFeatures: { type: [String], default: [] },
      targetCustomer: { type: String, default: '', trim: true },
      tone: {
        type: String,
        enum: ['premium', 'friendly', 'playful', 'technical'],
        default: 'friendly',
      },
      language: {
        type: String,
        enum: ['English', 'Urdu'],
        default: 'English',
      },
      hasImage: { type: Boolean, default: false },
      visionDetails: { type: String, default: '' },
    },
    output: {
      seoTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      shortDescription: { type: String, default: '' },
      longDescription: { type: String, default: '' },
      bulletPoints: { type: [String], default: [] },
      tags: { type: [String], default: [] },
      imageAltText: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

generationSchema.index({
  'input.productName': 'text',
  'input.category': 'text',
  'output.seoTitle': 'text',
  'output.tags': 'text',
});

export const Generation = mongoose.model('Generation', generationSchema);
