// Stub for WhatsApp sending. Replace with actual API integration (e.g., Meta WhatsApp Cloud API or Twilio WhatsApp)
exports.sendWhatsAppMessage = async ({ phone, message }) => {
    // TODO: integrate with real provider
    console.log("[WhatsApp Stub] sending to:", phone, "message:", message);
    return { success: true };
}

