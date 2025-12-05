import CompanySettings from "../models/companySettings.js";

// Return the single settings document (or empty object if none)
export const getCompanySettings = async (req, res) => {
  try {
    const doc = await CompanySettings.findOne({});
    return res.status(200).json(doc || {});
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to get settings" });
  }
};

// Create or update the single settings document
export const upsertCompanySettings = async (req, res) => {
  try {
    const {
      companyName,
      contact1,
      contact2,
      address,
      printLanguage,
      logo,
      removeLogo,
    } = req.body;

    const update = {
      companyName,
      contact1,
      contact2,
      address,
      printLanguage,
    };

    // Handle logo updates
    const wantRemove = removeLogo === true || removeLogo === "true";
    if (wantRemove) update.logo = null;
    else if (logo !== undefined) update.logo = logo;

    const saved = await CompanySettings.findOneAndUpdate(
      {},
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json(saved);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to save settings" });
  }
};

// Optional: clear settings (useful for resets)
export const deleteCompanySettings = async (_req, res) => {
  try {
    await CompanySettings.deleteMany({});
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to delete settings" });
  }
};