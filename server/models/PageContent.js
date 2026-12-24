
import mongoose from "mongoose";

// ==========================================
// PAGE SECTION SCHEMA
// ==========================================

const pageSectionSchema = new mongoose.Schema(
  {
    sectionKey: {
      type: String,
      required: true,
      trim: true,
    },

    sectionType: {
      type: String,
      enum: [
        "hero",
        "banner",
        "text",
        "image",
        "featured-books",
        "categories",
        "testimonials",
        "newsletter",
        "custom",
      ],
      default: "custom",
    },

    title: {
      type: String,
      default: "",
      trim: true,
    },

    subtitle: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    buttonText: {
      type: String,
      default: "",
    },

    buttonLink: {
      type: String,
      default: "",
    },

    isVisible: {
      type: Boolean,
      default: true,
    },

    displayOrder: {
      type: Number,
      default: 0,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);


// ==========================================
// SEO SCHEMA
// ==========================================

const seoSchema = new mongoose.Schema(
  {
    metaTitle: {
      type: String,
      default: "",
    },

    metaDescription: {
      type: String,
      default: "",
    },

    metaKeywords: {
      type: [String],
      default: [],
    },
  },
  {
    _id: false,
  }
);


// ==========================================
// PUBLISHED CONTENT SCHEMA
// ==========================================

const publishedContentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    sections: {
      type: [pageSectionSchema],
      default: [],
    },

    seo: {
      type: seoSchema,
      default: () => ({}),
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    _id: false,
  }
);


// ==========================================
// MAIN PAGE CONTENT SCHEMA
// ==========================================

const pageContentSchema = new mongoose.Schema(
  {
    // Unique page identifier
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // ======================================
    // DRAFT CONTENT
    // Admin edits these fields.
    // ======================================

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    sections: {
      type: [pageSectionSchema],
      default: [],
    },

    seo: {
      type: seoSchema,
      default: () => ({}),
    },

    // ======================================
    // PUBLISHED CONTENT
    // Public website reads this snapshot.
    // ======================================

    publishedContent: {
      type: publishedContentSchema,
      default: null,
    },

    // ======================================
    // PAGE STATUS
    // ======================================

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    // Publication date
    publishedAt: {
      type: Date,
      default: null,
    },

    // Last Admin who edited this page
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);


// ==========================================
// DATABASE INDEXES
// ==========================================

pageContentSchema.index({
  slug: 1,
  status: 1,
});


// ==========================================
// MODEL EXPORT
// ==========================================

const PageContent = mongoose.model(
  "PageContent",
  pageContentSchema
);

export default PageContent;
