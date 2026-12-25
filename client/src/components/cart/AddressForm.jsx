import { useState } from "react";
import api, { getErrorMessage } from "../../api/client";

const emptyForm = {
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
};

const AddressForm = ({ onSaved, onCancel }) => {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      // an empty second line is left out instead of being sent as ""
      const body = { ...form, line2: form.line2 || undefined };
      const response = await api.post("/addresses", body);
      onSaved(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label className="field">
        Address line 1
        <input name="line1" value={form.line1} onChange={handleChange} required />
      </label>
      <label className="field">
        Address line 2 (optional)
        <input name="line2" value={form.line2} onChange={handleChange} />
      </label>
      <div className="field-row">
        <label className="field">
          City
          <input name="city" value={form.city} onChange={handleChange} required />
        </label>
        <label className="field">
          State
          <input name="state" value={form.state} onChange={handleChange} required />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          Pincode
          <input
            name="pincode"
            inputMode="numeric"
            value={form.pincode}
            onChange={handleChange}
            required
          />
        </label>
        <label className="field">
          Phone
          <input
            name="phone"
            type="tel"
            inputMode="numeric"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </label>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? "Saving" : "Save address"}
        </button>
        {onCancel && (
          <button type="button" className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AddressForm;
