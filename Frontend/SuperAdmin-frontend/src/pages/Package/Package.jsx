import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../../api/config";

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlusIcon = ({ size = 16 }) => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: size, height: size }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
);
const PencilIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H9v-2a2 2 0 01.586-1.414z" />
    </svg>
);
const TrashIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4h6v3M3 7h18" />
    </svg>
);
const XIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: 20, height: 20 }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const StarIcon = ({ filled, size = 18 }) =>
    filled ? (
        <svg viewBox="0 0 24 24" fill="#facc15" style={{ width: size, height: size }}>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
    ) : (
        <svg fill="none" viewBox="0 0 24 24" stroke="#52525b" strokeWidth={2} style={{ width: size, height: size }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
    );

const Spinner = () => (
    <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
        <div style={{ width: 32, height: 32, border: "3px solid #3f3f46", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
);

// Normalize shape từ backend → shape nội bộ
// Backend GET_ALL trả: { id, name, price (=price_text string), desc, highlight, features: string[] }
// Backend GET_BY_ID trả: { id, name, price (=price_text), description, highlight, features: string[] }
const normalize = (p) => ({
    id: p.id,
    name: p.name,
    price_text: p.price ?? p.price_text ?? "",
    description: p.desc ?? p.description ?? "",
    is_highlight: p.highlight ?? p.is_highlight ?? false,
    is_active: p.is_active !== undefined ? p.is_active : true,
    features: (p.features || []).map((f, i) => ({
        id: `${p.id}-${i}`,
        feature_text: typeof f === "string" ? f : f.feature_text,
    })),
});

const EMPTY = { name: "", price_text: "", description: "", is_highlight: false, is_active: true, features: [] };

const inputSt = {
    display: "block", width: "100%", marginTop: 4, padding: "8px 10px",
    borderRadius: 8, border: "1px solid #3f3f46", background: "#27272a",
    color: "white", fontSize: 13, outline: "none", boxSizing: "border-box",
};

export default function Packages() {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null); // { id } | null
    const [pkg, setPkg] = useState(EMPTY);
    const [newFeat, setNewFeat] = useState("");
    const [tab, setTab] = useState("grid");

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    // ── Fetch all ───────────────────────────────────────────────────────────────
    const fetchAll = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API.GET_ALL_PACKAGES, { headers });
            setPackages(res.data.map(normalize));
        } catch (err) {
            console.error("Lỗi lấy danh sách gói:", err);
            alert("Không thể tải danh sách gói dịch vụ.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    // ── Modal open ──────────────────────────────────────────────────────────────
    const openAdd = () => { setEditing(null); setPkg(EMPTY); setNewFeat(""); setShowModal(true); };

    const openEdit = async (p) => {
        try {
            const res = await axios.get(API.GET_PACKAGE_BY_ID(p.id), { headers });
            setPkg(normalize(res.data));
        } catch {
            setPkg({ ...p });
        }
        setEditing({ id: p.id });
        setNewFeat("");
        setShowModal(true);
    };

    // ── Save ────────────────────────────────────────────────────────────────────
    const save = async () => {
        if (!pkg.name.trim()) return alert("Vui lòng nhập tên gói.");
        if (!pkg.price_text.trim()) return alert("Vui lòng nhập giá hiển thị.");

        const payload = {
            name: pkg.name.trim(),
            price_text: pkg.price_text.trim(),
            description: pkg.description.trim(),
            is_highlight: pkg.is_highlight,
            is_active: pkg.is_active,
            features: pkg.features.map((f) => f.feature_text),
        };

        setSaving(true);
        try {
            if (editing) await axios.put(API.UPDATE_PACKAGE(editing.id), payload, { headers });
            else await axios.post(API.CREATE_PACKAGE, payload, { headers });
            setShowModal(false);
            await fetchAll();
        } catch (err) {
            alert(err.response?.data?.message || "Lưu thông tin gói thất bại.");
        } finally {
            setSaving(false);
        }
    };

    // ── Delete ──────────────────────────────────────────────────────────────────
    const del = async (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa gói này?")) return;
        try {
            await axios.delete(API.DELETE_PACKAGE(id), { headers });
            setPackages((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
            alert(err.response?.data?.message || "Xóa gói thất bại.");
        }
    };

    // ── Toggle active (optimistic) ──────────────────────────────────────────────
    const toggleActive = async (id) => {
        const target = packages.find((p) => p.id === id);
        if (!target) return;
        const next = !target.is_active;
        setPackages((prev) => prev.map((p) => p.id === id ? { ...p, is_active: next } : p));
        try {
            await axios.patch(API.TOGGLE_PACKAGE_ACTIVE(id), { is_active: next }, { headers });
        } catch {
            setPackages((prev) => prev.map((p) => p.id === id ? { ...p, is_active: !next } : p));
            alert("Cập nhật trạng thái thất bại.");
        }
    };

    // ── Toggle highlight (optimistic) ──────────────────────────────────────────
    const toggleHL = async (id) => {
        const target = packages.find((p) => p.id === id);
        if (!target) return;
        const next = !target.is_highlight;
        setPackages((prev) => prev.map((p) => ({ ...p, is_highlight: p.id === id ? next : false })));
        try {
            await axios.patch(API.TOGGLE_PACKAGE_HIGHLIGHT(id), { is_highlight: next }, { headers });
        } catch {
            setPackages((prev) => prev.map((p) => ({ ...p, is_highlight: p.id === id ? !next : p.is_highlight })));
            alert("Cập nhật nổi bật thất bại.");
        }
    };

    const addFeat = () => {
        if (!newFeat.trim()) return;
        setPkg({ ...pkg, features: [...pkg.features, { id: `new-${Date.now()}`, feature_text: newFeat.trim() }] });
        setNewFeat("");
    };
    const rmFeat = (fid) => setPkg({ ...pkg, features: pkg.features.filter((f) => f.id !== fid) });

    return (
        <div style={{ minHeight: "100vh", background: "#09090b", color: "white", padding: "24px", fontFamily: "system-ui,sans-serif" }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>✦ Quản lý gói dịch vụ</h1>
                    <p style={{ fontSize: 13, color: "#71717a", marginTop: 4 }}>
                        {packages.length} gói · {packages.filter((p) => p.is_active).length} đang hoạt động
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ display: "flex", borderRadius: 8, overflow: "hidden", border: "1px solid #3f3f46" }}>
                        {["grid", "table"].map((t) => (
                            <button key={t} onClick={() => setTab(t)}
                                style={{
                                    padding: "6px 14px", fontSize: 12, border: "none", cursor: "pointer",
                                    background: tab === t ? "#4f46e5" : "#27272a", color: tab === t ? "white" : "#a1a1aa"
                                }}>
                                {t === "grid" ? "Lưới" : "Bảng"}
                            </button>
                        ))}
                    </div>
                    <button onClick={openAdd}
                        style={{
                            display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 8, border: "none",
                            cursor: "pointer", background: "linear-gradient(to right,#4f46e5,#0ea5e9,#10b981)", color: "white", fontWeight: 600, fontSize: 13
                        }}>
                        <PlusIcon size={16} /> Thêm gói
                    </button>
                </div>
            </div>

            {loading && <Spinner />}

            {/* Grid */}
            {!loading && tab === "grid" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 20 }}>
                    {packages.map((p) => (
                        <div key={p.id} style={{
                            borderRadius: 16, border: `1px solid ${p.is_highlight ? "#6366f1" : "#3f3f46"}`,
                            background: p.is_highlight ? "linear-gradient(to bottom,rgba(49,46,129,0.5),#18181b)" : "#18181b",
                            display: "flex", flexDirection: "column", position: "relative",
                            opacity: p.is_active ? 1 : 0.45, transition: "all .2s",
                            boxShadow: p.is_highlight ? "0 0 24px rgba(99,102,241,0.25)" : "none",
                        }}>
                            {p.is_highlight && (
                                <div style={{
                                    position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
                                    background: "#4f46e5", color: "white", fontSize: 10, fontWeight: 700, letterSpacing: 2,
                                    padding: "2px 12px", borderRadius: 999, textTransform: "uppercase", whiteSpace: "nowrap"
                                }}>
                                    Phổ biến
                                </div>
                            )}
                            <div style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                    <span style={{ fontSize: 20, fontWeight: 700 }}>{p.name}</span>
                                    <button onClick={() => toggleHL(p.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                                        <StarIcon filled={p.is_highlight} size={20} />
                                    </button>
                                </div>
                                <div style={{ marginBottom: 4 }}>
                                    <span style={{ fontSize: 20, fontWeight: 800 }}>{p.price_text || "Miễn phí"}</span>
                                </div>
                                <p style={{ fontSize: 12, color: "#71717a", marginBottom: 16, lineHeight: 1.5 }}>{p.description}</p>
                                <ul style={{ listStyle: "none", padding: 0, margin: 0, flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                                    {p.features.map((f) => (
                                        <li key={f.id} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: "#d4d4d8" }}>
                                            <span style={{ color: "#34d399", flexShrink: 0 }}>✓</span> {f.feature_text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div style={{ padding: "12px 20px 20px", borderTop: "1px solid #3f3f46", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <button onClick={() => toggleActive(p.id)} style={{
                                    fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, border: "none", cursor: "pointer",
                                    background: p.is_active ? "rgba(16,185,129,0.15)" : "#3f3f46", color: p.is_active ? "#34d399" : "#71717a"
                                }}>
                                    {p.is_active ? "Hoạt động" : "Ẩn"}
                                </button>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button onClick={() => openEdit(p)} style={{ padding: 7, background: "#854d0e", border: "none", borderRadius: 8, cursor: "pointer", display: "flex" }}><PencilIcon /></button>
                                    <button onClick={() => del(p.id)} style={{ padding: 7, background: "#7f1d1d", border: "none", borderRadius: 8, cursor: "pointer", display: "flex" }}><TrashIcon /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Table */}
            {!loading && tab === "table" && (
                <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid #3f3f46" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", background: "#18181b", fontSize: 13 }}>
                        <thead>
                            <tr style={{ background: "#27272a", color: "#a1a1aa", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>
                                {["Tên gói", "Giá", "Mô tả", "Tính năng", "Nổi bật", "Trạng thái", "Thao tác"].map((h) => (
                                    <th key={h} style={{ padding: "12px 16px", textAlign: ["Tên gói", "Giá", "Mô tả"].includes(h) ? "left" : "center", fontWeight: 600 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {packages.length === 0 ? (
                                <tr><td colSpan="7" style={{ textAlign: "center", padding: 32, color: "#52525b" }}>Chưa có gói nào.</td></tr>
                            ) : packages.map((p) => (
                                <tr key={p.id} style={{ borderBottom: "1px solid #27272a" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = "#1f1f22")}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                    <td style={{ padding: "12px 16px", fontWeight: 600 }}>{p.name}</td>
                                    <td style={{ padding: "12px 16px", color: "#a5b4fc", fontFamily: "monospace" }}>{p.price_text || "Miễn phí"}</td>
                                    <td style={{ padding: "12px 16px", color: "#71717a", maxWidth: 200 }}>{p.description}</td>
                                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                                        <span style={{ background: "#3f3f46", borderRadius: 6, padding: "2px 8px", fontSize: 11 }}>{p.features.length}</span>
                                    </td>
                                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                                        <button onClick={() => toggleHL(p.id)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                                            <StarIcon filled={p.is_highlight} size={18} />
                                        </button>
                                    </td>
                                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                                        <button onClick={() => toggleActive(p.id)} style={{
                                            fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6, border: "none", cursor: "pointer",
                                            background: p.is_active ? "rgba(16,185,129,0.15)" : "#3f3f46", color: p.is_active ? "#34d399" : "#71717a"
                                        }}>
                                            {p.is_active ? "Hoạt động" : "Ẩn"}
                                        </button>
                                    </td>
                                    <td style={{ padding: "12px 16px" }}>
                                        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                                            <button onClick={() => openEdit(p)} style={{ padding: 7, background: "#854d0e", border: "none", borderRadius: 6, cursor: "pointer", display: "flex" }}><PencilIcon /></button>
                                            <button onClick={() => del(p.id)} style={{ padding: 7, background: "#7f1d1d", border: "none", borderRadius: 6, cursor: "pointer", display: "flex" }}><TrashIcon /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
                    <div style={{ background: "#18181b", borderRadius: 20, border: "1px solid #3f3f46", width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.5)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #27272a" }}>
                            <span style={{ fontWeight: 700, fontSize: 16 }}>{editing ? "✏️ Cập nhật gói" : "➕ Thêm gói mới"}</span>
                            <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#71717a", padding: 4 }}><XIcon /></button>
                        </div>

                        <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                            <label style={{ fontSize: 11, color: "#71717a" }}>Tên gói *
                                <input style={inputSt} placeholder="VD: Pro" value={pkg.name} onChange={(e) => setPkg({ ...pkg, name: e.target.value })} />
                            </label>
                            <label style={{ fontSize: 11, color: "#71717a" }}>Hiển thị giá *
                                <input style={inputSt} placeholder="đ522,500 VND / tháng" value={pkg.price_text} onChange={(e) => setPkg({ ...pkg, price_text: e.target.value })} />
                            </label>
                            <label style={{ fontSize: 11, color: "#71717a" }}>Mô tả
                                <textarea rows={2} style={{ ...inputSt, resize: "none" }} placeholder="Mô tả ngắn..." value={pkg.description} onChange={(e) => setPkg({ ...pkg, description: e.target.value })} />
                            </label>
                            <div style={{ display: "flex", gap: 10 }}>
                                {[
                                    { key: "is_highlight", label: "⭐ Gói nổi bật", ac: "rgba(234,179,8,0.15)", ab: "#ca8a04", at: "#fbbf24" },
                                    { key: "is_active", label: "✓ Đang hoạt động", ac: "rgba(16,185,129,0.15)", ab: "#059669", at: "#34d399" },
                                ].map(({ key, label, ac, ab, at }) => (
                                    <button key={key} onClick={() => setPkg({ ...pkg, [key]: !pkg[key] })}
                                        style={{
                                            flex: 1, padding: "8px 12px", borderRadius: 8, fontSize: 13, cursor: "pointer",
                                            border: `1px solid ${pkg[key] ? ab : "#3f3f46"}`,
                                            background: pkg[key] ? ac : "#27272a", color: pkg[key] ? at : "#71717a", fontWeight: 500
                                        }}>
                                        {label}
                                    </button>
                                ))}
                            </div>

                            <div style={{ borderTop: "1px solid #27272a", paddingTop: 14 }}>
                                <div style={{ fontSize: 11, color: "#71717a", marginBottom: 8 }}>Tính năng</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 8, maxHeight: 150, overflowY: "auto" }}>
                                    {pkg.features.length === 0 && (
                                        <p style={{ fontSize: 12, color: "#52525b", textAlign: "center", padding: "8px 0" }}>Chưa có tính năng nào</p>
                                    )}
                                    {pkg.features.map((f) => (
                                        <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 8, background: "#27272a", borderRadius: 8, padding: "7px 12px", fontSize: 13 }}>
                                            <span style={{ color: "#34d399" }}>✓</span>
                                            <span style={{ flex: 1, color: "#e4e4e7" }}>{f.feature_text}</span>
                                            <button onClick={() => rmFeat(f.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#52525b", fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <input style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #3f3f46", background: "#27272a", color: "white", fontSize: 13, outline: "none" }}
                                        placeholder="Thêm tính năng... (Enter)" value={newFeat}
                                        onChange={(e) => setNewFeat(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && addFeat()} />
                                    <button onClick={addFeat} style={{ padding: "8px 14px", background: "#4f46e5", border: "none", borderRadius: 8, cursor: "pointer", color: "white", fontSize: 20, lineHeight: 1 }}>+</button>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "16px 24px", borderTop: "1px solid #27272a" }}>
                            <button onClick={() => setShowModal(false)}
                                style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#3f3f46", color: "white", cursor: "pointer", fontSize: 13 }}>
                                Hủy
                            </button>
                            <button onClick={save} disabled={saving}
                                style={{
                                    padding: "8px 20px", borderRadius: 8, border: "none",
                                    background: saving ? "#3730a3" : "#4f46e5", color: "white",
                                    cursor: saving ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600, opacity: saving ? 0.7 : 1
                                }}>
                                {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Thêm mới"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}