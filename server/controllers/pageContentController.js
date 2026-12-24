
import PageContent from "../models/PageContent.js";

// ==========================================
// HELPER: NORMALIZE PAGE SLUG
// ==========================================

const normalizeSlug = (slug) => {
  return String(slug || "")
    .trim()
    .toLowerCase();
};


// ==========================================
// HELPER: CREATE PUBLISHED SNAPSHOT
// ==========================================

const createPublishedSnapshot = (page, publishedAt) => {
  return {
    title: page.title,
    description: page.description || "",

    sections: (page.sections || []).map((section) =>
      section.toObject
        ? section.toObject()
        : section
    ),

    seo: page.seo
      ? page.seo.toObject
        ? page.seo.toObject()
        : page.seo
      : {},

    publishedAt: publishedAt || new Date(),
  };
};


// ==========================================
// HELPER: PRESERVE EXISTING LIVE CONTENT
// ==========================================

const preservePublishedContent = (page) => {
  // Only preserve content when the page is already
  // published but does not have a saved snapshot.

  if (
    page.status === "published" &&
    !page.publishedContent
  ) {
    page.publishedContent = createPublishedSnapshot(
      page,
      page.publishedAt || new Date()
    );
  }
};


// ==========================================
// GET ALL WEBSITE PAGES (ADMIN)
// ==========================================

export const getAdminPages = async (req, res) => {
  try {
    const pages = await PageContent.find()
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: pages.length,
      pages,
    });

  } catch (error) {
    console.error("Get admin pages error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve website pages.",
    });
  }
};


// ==========================================
// GET ONE WEBSITE PAGE (ADMIN)
// ==========================================

export const getAdminPageBySlug = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);

    const page = await PageContent.findOne({ slug });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Website page not found.",
      });
    }

    return res.status(200).json({
      success: true,
      page,
    });

  } catch (error) {
    console.error("Get admin page error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve this page.",
    });
  }
};


// ==========================================
// CREATE OR UPDATE WEBSITE PAGE (ADMIN)
// SAVE DRAFT ONLY
// ==========================================

export const savePageContent = async (req, res) => {
  try {
    const {
      slug,
      title,
      description,
      sections,
      seo,
    } = req.body;

    // Validate required fields
    if (!slug || !title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: "Page slug and title are required.",
      });
    }

    const normalizedSlug = normalizeSlug(slug);

    if (!/^[a-z0-9-]+$/.test(normalizedSlug)) {
      return res.status(400).json({
        success: false,
        message:
          "Page slug can contain only lowercase letters, numbers and hyphens.",
      });
    }

    if (
      sections !== undefined &&
      !Array.isArray(sections)
    ) {
      return res.status(400).json({
        success: false,
        message: "Page sections must be an array.",
      });
    }

    // Find existing page
    let page = await PageContent.findOne({
      slug: normalizedSlug,
    });

    // ======================================
    // EXISTING PAGE
    // ======================================

    if (page) {

      // Preserve the old live content BEFORE
      // changing any draft fields.
      preservePublishedContent(page);

      // Update draft fields only
      page.title = String(title).trim();

      page.description = description || "";

      if (sections !== undefined) {
        page.sections = sections;
      }

      if (seo !== undefined) {
        page.seo = seo;
      }

      page.updatedBy = req.admin.id;

      // IMPORTANT:
      // Do not change page.status.
      // Do not overwrite publishedContent.
      // Do not change publishedAt.

      await page.save();

    } else {

      // ======================================
      // NEW PAGE
      // ======================================

      page = new PageContent({
        slug: normalizedSlug,
        title: String(title).trim(),
        description: description || "",
        sections: sections || [],
        seo: seo || {},
        status: "draft",
        publishedContent: null,
        publishedAt: null,
        updatedBy: req.admin.id,
      });

      await page.save();
    }

    return res.status(200).json({
      success: true,
      message:
        "Draft saved successfully. Your published website has not been changed.",
      page,
    });

  } catch (error) {
    console.error("Save page content error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "This page already exists. Please refresh and try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to save page content.",
    });
  }
};


// ==========================================
// PUBLISH WEBSITE PAGE (ADMIN)
// COPY DRAFT INTO PUBLISHED CONTENT
// ==========================================

export const publishPage = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);

    const page = await PageContent.findOne({ slug });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Website page not found.",
      });
    }

    const publishedAt = new Date();

    // Create a separate published snapshot
    // using the latest saved draft.
    page.publishedContent = createPublishedSnapshot(
      page,
      publishedAt
    );

    page.status = "published";
    page.publishedAt = publishedAt;
    page.updatedBy = req.admin.id;

    await page.save();

    return res.status(200).json({
      success: true,
      message: "Website page published successfully.",
      page,
    });

  } catch (error) {
    console.error("Publish page error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to publish this page.",
    });
  }
};


// ==========================================
// UNPUBLISH WEBSITE PAGE (ADMIN)
// ==========================================

export const unpublishPage = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);

    const page = await PageContent.findOneAndUpdate(
      { slug },
      {
        $set: {
          status: "draft",
          updatedBy: req.admin.id,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Website page not found.",
      });
    }

    // Keep publishedContent as a snapshot.
    // The public API will not serve it while
    // the page status is draft.

    return res.status(200).json({
      success: true,
      message: "Website page unpublished successfully.",
      page,
    });

  } catch (error) {
    console.error("Unpublish page error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to unpublish this page.",
    });
  }
};


// ==========================================
// DELETE WEBSITE PAGE (ADMIN)
// ==========================================

export const deletePageContent = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);

    const page = await PageContent.findOneAndDelete({
      slug,
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Website page not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Website page deleted successfully.",
    });

  } catch (error) {
    console.error("Delete page error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete this page.",
    });
  }
};


// ==========================================
// GET PUBLISHED PAGE (PUBLIC WEBSITE)
// ==========================================

export const getPublishedPage = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);

    const page = await PageContent.findOne({
      slug,
      status: "published",
    })
      .select("-updatedBy")
      .lean();

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Published page not found.",
      });
    }

    // Use the published snapshot.
    // Legacy published pages temporarily fall back
    // to their existing fields until their first save
    // creates a protected snapshot.

    const publishedVersion = page.publishedContent || {
      title: page.title,
      description: page.description,
      sections: page.sections,
      seo: page.seo,
      publishedAt: page.publishedAt,
    };

    return res.status(200).json({
      success: true,

      page: {
        _id: page._id,
        slug: page.slug,
        title: publishedVersion.title,
        description: publishedVersion.description,
        sections: publishedVersion.sections,
        seo: publishedVersion.seo,
        status: page.status,
        publishedAt:
          publishedVersion.publishedAt || page.publishedAt,
      },
    });

  } catch (error) {
    console.error("Get published page error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve published page.",
    });
  }
};
