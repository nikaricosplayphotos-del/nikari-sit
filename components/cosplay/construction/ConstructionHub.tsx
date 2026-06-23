"use client";

import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { COSPLAY_STL_STATUSES, COSPLAY_STL_STATUS_LABELS } from "@/lib/cosplay/constants";
import { resolveFabricDisplayValue } from "@/lib/cosplay/constructionProgress";
import type { CosplayProjectBundle, CosplayStlStatus } from "@/lib/cosplay/types";
import {
  deleteCosplayClothingOptionAction,
  deleteCosplayFabricAction,
  deleteCosplayMakeupImageAction,
  deleteCosplayMaterialAction,
  deleteCosplayStlAction,
  deleteCosplayWigItemAction,
  upsertCosplayClothingOptionAction,
  upsertCosplayFabricAction,
  upsertCosplayMakeupImageAction,
  upsertCosplayMaterialAction,
  upsertCosplayStlAction,
  upsertCosplayWigItemAction
} from "@/services/cosplayActions";
import { CosplayCreateSection } from "../CosplayCreateSection";
import { CosplayWorkspaceShell } from "../CosplayWorkspaceShell";
import { CosplayImageUploadField, isPreviewableMediaUrl } from "../CosplayImageUpload";
import { CosplaySelect } from "../CosplaySelect";
import { uploadCosplayFile } from "../cosplayUpload";
import {
  COSPLAY_CONSTRUCTION_SECTIONS,
  cosplayButtonClass,
  cosplayInputClass,
  cosplayTabButtonClass,
  cosplayTabNavClass,
  cosplayTabNavShellClass,
  cosplayWorkspaceDividerClass,
  cosplayWorkspaceItemClass,
  cosplayWorkspaceSurfaceClass,
  formatCurrency,
  formatCurrencyInput,
  maskCurrencyBrlInput,
  parseCurrencyBrl,
  type CosplayConstructionSectionId
} from "../cosplayUi";
import { CosplayLightboxProvider, CosplayPreviewThumb, useCosplayLightbox } from "./CosplayLightbox";

const MATERIAL_SUGGESTIONS = [
  "Cola",
  "Tinta",
  "EVA",
  "Worbla",
  "Resina",
  "Massa modelar",
  "Isopor",
  "Hot glue",
  "Primer",
  "Verniz",
  "Silicone",
  "Lixa"
];

type PanelProps = {
  projectId: string;
  isPending: boolean;
  startTransition: (fn: () => Promise<void>) => void;
  onSaved: () => void;
};

function Field({
  label,
  children,
  className = ""
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-foreground/45">{label}</span>
      {children}
    </label>
  );
}

function MaterialsSection({
  projectId,
  materials,
  stlFiles,
  isPending,
  startTransition,
  onSaved
}: PanelProps & {
  materials: CosplayProjectBundle["materials"];
  stlFiles: CosplayProjectBundle["stlFiles"];
}) {
  const lightbox = useCosplayLightbox();
  const [materialForm, setMaterialForm] = useState({ name: "", quantity: "", value: "", notes: "" });
  const [stlForm, setStlForm] = useState({
    name: "",
    original_link: "",
    file_value: "",
    status: "nao_iniciado" as CosplayStlStatus,
    preview_image_url: ""
  });
  const [materialOpen, setMaterialOpen] = useState(false);
  const [stlOpen, setStlOpen] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [editingStlId, setEditingStlId] = useState<string | null>(null);

  function resetMaterialForm() {
    setMaterialForm({ name: "", quantity: "", value: "", notes: "" });
    setEditingMaterialId(null);
  }

  function resetStlForm() {
    setStlForm({ name: "", original_link: "", file_value: "", status: "nao_iniciado", preview_image_url: "" });
    setEditingStlId(null);
  }

  return (
    <div className="space-y-6">
      <section className={cosplayWorkspaceSurfaceClass}>
        <h3 className="mb-4 text-sm font-semibold text-foreground/88">Materiais</h3>
        <CosplayCreateSection
          label={editingMaterialId ? "Editar material" : "Adicionar material"}
          open={materialOpen}
          onOpenChange={(open) => {
            if (open) {
              if (!editingMaterialId) resetMaterialForm();
              setMaterialOpen(true);
            } else {
              resetMaterialForm();
              setMaterialOpen(false);
            }
          }}
        >
          {(close) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Material" className="sm:col-span-2">
                <input
                  className={cosplayInputClass}
                  list="material-suggestions"
                  placeholder="Ex.: Cola, tinta..."
                  value={materialForm.name}
                  onChange={(e) => setMaterialForm((c) => ({ ...c, name: e.target.value }))}
                />
                <datalist id="material-suggestions">
                  {MATERIAL_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </Field>
              <Field label="Quantidade">
                <input
                  className={cosplayInputClass}
                  placeholder="Ex.: 2"
                  value={materialForm.quantity}
                  onChange={(e) => setMaterialForm((c) => ({ ...c, quantity: e.target.value }))}
                />
              </Field>
              <Field label="Valor">
                <input
                  className={cosplayInputClass}
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  value={materialForm.value}
                  onChange={(e) => setMaterialForm((c) => ({ ...c, value: maskCurrencyBrlInput(e.target.value) }))}
                />
              </Field>
              <Field label="Observações" className="sm:col-span-2">
                <input
                  className={cosplayInputClass}
                  placeholder="Detalhes opcionais"
                  value={materialForm.notes}
                  onChange={(e) => setMaterialForm((c) => ({ ...c, notes: e.target.value }))}
                />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  className={cosplayButtonClass}
                  disabled={isPending || !materialForm.name.trim()}
                  onClick={() =>
                    startTransition(async () => {
                      await upsertCosplayMaterialAction(projectId, {
                        ...(editingMaterialId ? { id: editingMaterialId } : {}),
                        category: "acessorios",
                        name: materialForm.name,
                        quantity: Number(materialForm.quantity) || undefined,
                        value: parseCurrencyBrl(materialForm.value),
                        notes: materialForm.notes
                      });
                      resetMaterialForm();
                      setMaterialOpen(false);
                      close();
                      onSaved();
                    })
                  }
                >
                  {editingMaterialId ? "Salvar" : "Adicionar"}
                </button>
              </div>
            </div>
          )}
        </CosplayCreateSection>

        <div className="mt-4 space-y-3">
          {materials.length === 0 ? <p className="text-sm text-foreground/45">Nenhum material cadastrado ainda.</p> : null}
          {materials.map((item) => (
            <div key={item.id} className={`${cosplayWorkspaceItemClass} flex flex-wrap items-center gap-3`}>
              <input
                type="checkbox"
                className="shrink-0 accent-[#ffb7d5]"
                checked={item.purchased}
                title="Marcar como comprado"
                onChange={() =>
                  startTransition(async () => {
                    await upsertCosplayMaterialAction(projectId, {
                      id: item.id,
                      category: item.category,
                      name: item.name,
                      quantity: item.quantity ?? undefined,
                      value: item.value ?? undefined,
                      notes: item.notes ?? undefined,
                      purchased: !item.purchased
                    });
                    onSaved();
                  })
                }
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground/90">
                  {item.name}
                  {item.quantity != null ? <span className="text-foreground/45"> · {item.quantity}</span> : null}
                </p>
                {item.notes ? <p className="mt-0.5 text-xs text-foreground/45">{item.notes}</p> : null}
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums text-[#ffb7d5]">
                {formatCurrency(Number(item.value ?? 0))}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-[#ffb7d5]"
                  onClick={() => {
                    setEditingMaterialId(item.id);
                    setMaterialForm({
                      name: item.name,
                      quantity: item.quantity != null ? String(item.quantity) : "",
                      value: formatCurrencyInput(item.value),
                      notes: item.notes ?? ""
                    });
                    setMaterialOpen(true);
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-red-300"
                  onClick={() =>
                    startTransition(async () => {
                      await deleteCosplayMaterialAction(projectId, item.id);
                      onSaved();
                    })
                  }
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={cosplayWorkspaceSurfaceClass}>
        <h3 className="mb-4 text-sm font-semibold text-foreground/88">Impressão 3D</h3>
        <CosplayCreateSection
          label={editingStlId ? "Editar arquivo 3D" : "Novo arquivo 3D"}
          open={stlOpen}
          onOpenChange={(open) => {
            if (open) {
              if (!editingStlId) resetStlForm();
              setStlOpen(true);
            } else {
              resetStlForm();
              setStlOpen(false);
            }
          }}
        >
          {(close) => (
            <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nome" className="sm:col-span-2">
                  <input
                    className={cosplayInputClass}
                    value={stlForm.name}
                    onChange={(e) => setStlForm((c) => ({ ...c, name: e.target.value }))}
                  />
                </Field>
                <Field label="Link do arquivo" className="sm:col-span-2">
                  <input
                    className={cosplayInputClass}
                    placeholder="https://..."
                    value={stlForm.original_link}
                    onChange={(e) => setStlForm((c) => ({ ...c, original_link: e.target.value }))}
                  />
                </Field>
                <Field label="Valor do arquivo">
                  <input
                    className={cosplayInputClass}
                    inputMode="decimal"
                    placeholder="R$ 0,00"
                    value={stlForm.file_value}
                    onChange={(e) => setStlForm((c) => ({ ...c, file_value: maskCurrencyBrlInput(e.target.value) }))}
                  />
                </Field>
                <Field label="Status">
                  <CosplaySelect
                    aria-label="Status da impressão 3D"
                    value={stlForm.status}
                    onChange={(status) => setStlForm((c) => ({ ...c, status }))}
                    options={COSPLAY_STL_STATUSES.map((status) => ({
                      value: status,
                      label: COSPLAY_STL_STATUS_LABELS[status]
                    }))}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    className={cosplayButtonClass}
                    disabled={isPending || !stlForm.name.trim()}
                    onClick={() =>
                      startTransition(async () => {
                        await upsertCosplayStlAction(projectId, {
                          ...(editingStlId ? { id: editingStlId } : {}),
                          name: stlForm.name,
                          original_link: stlForm.original_link,
                          file_value: parseCurrencyBrl(stlForm.file_value),
                          status: stlForm.status,
                          preview_image_url: stlForm.preview_image_url
                        });
                        resetStlForm();
                        setStlOpen(false);
                        close();
                        onSaved();
                      })
                    }
                  >
                    Salvar registro
                  </button>
                </div>
              </div>
              <div className="min-w-[10rem]">
                <CosplayImageUploadField
                  label="Preview"
                  value={stlForm.preview_image_url || null}
                  onChange={(url) => setStlForm((c) => ({ ...c, preview_image_url: url ?? "" }))}
                  onUpload={(file) => uploadCosplayFile(projectId, file)}
                  previewSize="compact"
                />
              </div>
            </div>
          )}
        </CosplayCreateSection>

        <div className="mt-4 space-y-3">
          {stlFiles.length === 0 ? <p className="text-sm text-foreground/45">Nenhum arquivo 3D cadastrado.</p> : null}
          {stlFiles.map((file) => (
            <div key={file.id} className={`${cosplayWorkspaceItemClass} flex flex-wrap items-center gap-3`}>
              <input
                type="checkbox"
                className="shrink-0 accent-[#ffb7d5]"
                checked={file.purchased}
                title="Marcar valor como gasto"
                onChange={() =>
                  startTransition(async () => {
                    await upsertCosplayStlAction(projectId, {
                      id: file.id,
                      name: file.name,
                      original_link: file.original_link ?? undefined,
                      file_value: file.file_value ?? undefined,
                      status: file.status,
                      preview_image_url: file.preview_image_url ?? undefined,
                      purchased: !file.purchased
                    });
                    onSaved();
                  })
                }
              />
              {file.preview_image_url ? (
                <CosplayPreviewThumb
                  src={file.preview_image_url}
                  onClick={() => lightbox.open(file.preview_image_url!, 0, file.name)}
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground/90">{file.name}</p>
                <p className="mt-0.5 text-xs text-foreground/45">{COSPLAY_STL_STATUS_LABELS[file.status]}</p>
              </div>
              <span className="shrink-0 text-sm tabular-nums text-[#ffb7d5]">
                {formatCurrency(Number(file.file_value ?? 0))}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-[#ffb7d5]"
                  onClick={() => {
                    setEditingStlId(file.id);
                    setStlForm({
                      name: file.name,
                      original_link: file.original_link ?? "",
                      file_value: formatCurrencyInput(file.file_value),
                      status: file.status,
                      preview_image_url: file.preview_image_url ?? ""
                    });
                    setStlOpen(true);
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-red-300"
                  onClick={() =>
                    startTransition(async () => {
                      await deleteCosplayStlAction(projectId, file.id);
                      onSaved();
                    })
                  }
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function FabricsSection({
  projectId,
  fabrics,
  isPending,
  startTransition,
  onSaved
}: PanelProps & { fabrics: CosplayProjectBundle["fabrics"] }) {
  const lightbox = useCosplayLightbox();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fabric_name: "",
    color: "",
    shop: "",
    value: "",
    shop_link: "",
    preview_image_url: "",
    notes: ""
  });

  function resetForm() {
    setForm({ fabric_name: "", color: "", shop: "", value: "", shop_link: "", preview_image_url: "", notes: "" });
    setEditingId(null);
  }

  return (
    <section className={cosplayWorkspaceSurfaceClass}>
      <CosplayCreateSection
        label={editingId ? "Editar tecido" : "Adicionar tecido"}
        open={open}
        onOpenChange={(next) => {
          if (next) {
            if (!editingId) resetForm();
            setOpen(true);
          } else {
            resetForm();
            setOpen(false);
          }
        }}
      >
        {(close) => (
          <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tecido" className="sm:col-span-2">
                <input className={cosplayInputClass} value={form.fabric_name} onChange={(e) => setForm((c) => ({ ...c, fabric_name: e.target.value }))} />
              </Field>
              <Field label="Cor">
                <input className={cosplayInputClass} value={form.color} onChange={(e) => setForm((c) => ({ ...c, color: e.target.value }))} />
              </Field>
              <Field label="Loja">
                <input className={cosplayInputClass} value={form.shop} onChange={(e) => setForm((c) => ({ ...c, shop: e.target.value }))} />
              </Field>
              <Field label="Valor">
                <input
                  className={cosplayInputClass}
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  value={form.value}
                  onChange={(e) => setForm((c) => ({ ...c, value: maskCurrencyBrlInput(e.target.value) }))}
                />
              </Field>
              <Field label="Link da loja">
                <input className={cosplayInputClass} value={form.shop_link} onChange={(e) => setForm((c) => ({ ...c, shop_link: e.target.value }))} />
              </Field>
              <Field label="Observações" className="sm:col-span-2">
                <input className={cosplayInputClass} value={form.notes} onChange={(e) => setForm((c) => ({ ...c, notes: e.target.value }))} />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  className={cosplayButtonClass}
                  disabled={isPending || !form.fabric_name.trim()}
                  onClick={() =>
                    startTransition(async () => {
                      await upsertCosplayFabricAction(projectId, {
                        ...(editingId ? { id: editingId } : {}),
                        fabric_name: form.fabric_name,
                        color: form.color,
                        shop: form.shop,
                        value: parseCurrencyBrl(form.value),
                        shop_link: form.shop_link,
                        preview_image_url: form.preview_image_url,
                        notes: form.notes
                      });
                      resetForm();
                      setOpen(false);
                      close();
                      onSaved();
                    })
                  }
                >
                  {editingId ? "Salvar" : "Adicionar tecido"}
                </button>
              </div>
            </div>
            <CosplayImageUploadField
              label="Preview do tecido"
              value={form.preview_image_url || null}
              onChange={(url) => setForm((c) => ({ ...c, preview_image_url: url ?? "" }))}
              onUpload={(file) => uploadCosplayFile(projectId, file)}
              previewSize="compact"
            />
          </div>
        )}
      </CosplayCreateSection>

      <div className="mt-4 space-y-3">
        {fabrics.map((fabric) => (
          <div key={fabric.id} className={`${cosplayWorkspaceItemClass} flex flex-wrap items-center gap-3`}>
            <input
              type="checkbox"
              className="accent-[#ffb7d5]"
              checked={fabric.purchased}
              onChange={() =>
                startTransition(async () => {
                  await upsertCosplayFabricAction(projectId, {
                    id: fabric.id,
                    fabric_name: fabric.fabric_name,
                    color: fabric.color ?? undefined,
                    shop: fabric.shop ?? undefined,
                    value: resolveFabricDisplayValue(fabric) || undefined,
                    shop_link: fabric.shop_link ?? undefined,
                    preview_image_url: fabric.preview_image_url ?? undefined,
                    notes: fabric.notes ?? undefined,
                    purchased: !fabric.purchased
                  });
                  onSaved();
                })
              }
            />
            {fabric.preview_image_url ? (
              <CosplayPreviewThumb
                src={fabric.preview_image_url}
                onClick={() => lightbox.open(fabric.preview_image_url!, 0, fabric.fabric_name)}
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground/90">{fabric.fabric_name}</p>
              <p className="text-xs text-foreground/45">
                {[fabric.color, fabric.shop].filter(Boolean).join(" · ") || "Sem detalhes"}
              </p>
            </div>
            <span className="text-sm tabular-nums text-[#ffb7d5]">{formatCurrency(resolveFabricDisplayValue(fabric))}</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="text-xs text-foreground/40 hover:text-[#ffb7d5]"
                onClick={() => {
                  setEditingId(fabric.id);
                  setForm({
                    fabric_name: fabric.fabric_name,
                    color: fabric.color ?? "",
                    shop: fabric.shop ?? "",
                    value: formatCurrencyInput(fabric.value ?? fabric.price_per_meter),
                    shop_link: fabric.shop_link ?? "",
                    preview_image_url: fabric.preview_image_url ?? "",
                    notes: fabric.notes ?? ""
                  });
                  setOpen(true);
                }}
              >
                Editar
              </button>
              <button
                type="button"
                className="text-xs text-foreground/40 hover:text-red-300"
                onClick={() =>
                  startTransition(async () => {
                    await deleteCosplayFabricAction(projectId, fabric.id);
                    onSaved();
                  })
                }
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function WigSection({
  projectId,
  wigItems,
  isPending,
  startTransition,
  onSaved
}: PanelProps & { wigItems: CosplayProjectBundle["wigItems"] }) {
  const lightbox = useCosplayLightbox();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ shop_name: "", value: "", preview_image_url: "" });

  function resetForm() {
    setForm({ shop_name: "", value: "", preview_image_url: "" });
    setEditingId(null);
  }

  return (
    <section className={cosplayWorkspaceSurfaceClass}>
      <CosplayCreateSection
        label={editingId ? "Editar peruca" : "Adicionar peruca"}
        open={open}
        onOpenChange={(next) => {
          if (next) {
            if (!editingId) resetForm();
            setOpen(true);
          } else {
            resetForm();
            setOpen(false);
          }
        }}
      >
        {(close) => (
          <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Loja" className="sm:col-span-2">
                <input className={cosplayInputClass} value={form.shop_name} onChange={(e) => setForm((c) => ({ ...c, shop_name: e.target.value }))} />
              </Field>
              <Field label="Valor">
                <input
                  className={cosplayInputClass}
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  value={form.value}
                  onChange={(e) => setForm((c) => ({ ...c, value: maskCurrencyBrlInput(e.target.value) }))}
                />
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  className={cosplayButtonClass}
                  disabled={isPending || !form.shop_name.trim()}
                  onClick={() =>
                    startTransition(async () => {
                      await upsertCosplayWigItemAction(projectId, {
                        ...(editingId ? { id: editingId } : {}),
                        shop_name: form.shop_name,
                        value: parseCurrencyBrl(form.value),
                        preview_image_url: form.preview_image_url
                      });
                      resetForm();
                      setOpen(false);
                      close();
                      onSaved();
                    })
                  }
                >
                  {editingId ? "Salvar" : "Adicionar"}
                </button>
              </div>
            </div>
            <CosplayImageUploadField
              label="Imagem"
              value={form.preview_image_url || null}
              onChange={(url) => setForm((c) => ({ ...c, preview_image_url: url ?? "" }))}
              onUpload={(file) => uploadCosplayFile(projectId, file)}
              previewSize="compact"
            />
          </div>
        )}
      </CosplayCreateSection>

      <div className="mt-4 space-y-3">
        {wigItems.map((item) => (
          <div key={item.id} className={`${cosplayWorkspaceItemClass} flex flex-wrap items-center gap-3`}>
            <input
              type="checkbox"
              className="accent-[#ffb7d5]"
              checked={item.purchased}
              onChange={() =>
                startTransition(async () => {
                  await upsertCosplayWigItemAction(projectId, {
                    id: item.id,
                    shop_name: item.shop_name,
                    value: item.value ?? undefined,
                    preview_image_url: item.preview_image_url ?? undefined,
                    purchased: !item.purchased
                  });
                  onSaved();
                })
              }
            />
            {item.preview_image_url ? (
              <CosplayPreviewThumb src={item.preview_image_url} onClick={() => lightbox.open(item.preview_image_url!, 0, item.shop_name)} />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground/90">{item.shop_name}</p>
            </div>
            <span className="text-sm tabular-nums text-[#ffb7d5]">{formatCurrency(Number(item.value ?? 0))}</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="text-xs text-foreground/40 hover:text-[#ffb7d5]"
                onClick={() => {
                  setEditingId(item.id);
                  setForm({
                    shop_name: item.shop_name,
                    value: formatCurrencyInput(item.value),
                    preview_image_url: item.preview_image_url ?? ""
                  });
                  setOpen(true);
                }}
              >
                Editar
              </button>
              <button
                type="button"
                className="text-xs text-foreground/40 hover:text-red-300"
                onClick={() =>
                  startTransition(async () => {
                    await deleteCosplayWigItemAction(projectId, item.id);
                    onSaved();
                  })
                }
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function MakeupSection({
  projectId,
  makeupImages,
  isPending,
  startTransition,
  onSaved
}: PanelProps & { makeupImages: CosplayProjectBundle["makeupImages"] }) {
  const lightbox = useCosplayLightbox();
  const [draftUrl, setDraftUrl] = useState("");

  const allUrls = makeupImages.map((item) => item.image_url);

  return (
    <section className={cosplayWorkspaceSurfaceClass}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          {makeupImages.length === 0 ? (
            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-foreground/12 bg-black/15 text-sm text-foreground/45">
              Adicione referências de maquiagem
            </div>
          ) : (
            <button
              type="button"
              className="block w-full overflow-hidden rounded-2xl border border-foreground/10"
              onClick={() => lightbox.open(allUrls, 0, "Maquiagem")}
            >
              <img src={makeupImages[0].image_url} alt="" className="max-h-[420px] w-full object-contain bg-black/30" />
            </button>
          )}
          {makeupImages.length > 1 ? (
            <div className="mt-3 grid grid-cols-2 gap-2 max-sm:grid-cols-2 sm:grid-cols-4">
              {makeupImages.map((item, index) => (
                <CosplayPreviewThumb
                  key={item.id}
                  src={item.image_url}
                  size="md"
                  onClick={() => lightbox.open(allUrls, index, "Maquiagem")}
                />
              ))}
            </div>
          ) : null}
        </div>
        <div className="space-y-3">
          <CosplayImageUploadField
            label="Nova referência"
            value={draftUrl || null}
            onChange={(url) => setDraftUrl(url ?? "")}
            onUpload={(file) => uploadCosplayFile(projectId, file)}
            previewSize="compact"
            layout="hero"
          />
          <button
            type="button"
            className={`${cosplayButtonClass} w-full`}
            disabled={isPending || !draftUrl.trim()}
            onClick={() =>
              startTransition(async () => {
                await upsertCosplayMakeupImageAction(projectId, { image_url: draftUrl });
                setDraftUrl("");
                onSaved();
              })
            }
          >
            Adicionar referência
          </button>
          <div className="space-y-2">
            {makeupImages.map((item, index) => (
              <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-foreground/8 bg-black/15 px-3 py-2">
                <button
                  type="button"
                  className="truncate text-left text-xs text-[#ffb7d5] hover:underline"
                  onClick={() => lightbox.open(allUrls, index, "Maquiagem")}
                >
                  Referência {index + 1}
                </button>
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-red-300"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      await deleteCosplayMakeupImageAction(projectId, item.id);
                      onSaved();
                    })
                  }
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CosplaySection({
  projectId,
  options,
  isPending,
  startTransition,
  onSaved
}: PanelProps & { options: CosplayProjectBundle["clothingOptions"] }) {
  const lightbox = useCosplayLightbox();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteOptionId, setPendingDeleteOptionId] = useState<string | null>(null);
  const [pendingDeleteOptionName, setPendingDeleteOptionName] = useState("");
  const [form, setForm] = useState({ shop_name: "", link: "", preview_image_url: "", price: "", notes: "" });

  const comparisonItems = useMemo(
    () =>
      options
        .filter((item) => item.preview_image_url && isPreviewableMediaUrl(item.preview_image_url))
        .map((item) => ({ id: item.id, url: item.preview_image_url!, label: item.shop_name })),
    [options]
  );

  const comparisonUrls = comparisonItems.map((item) => item.url);

  function resetForm() {
    setForm({ shop_name: "", link: "", preview_image_url: "", price: "", notes: "" });
    setEditingId(null);
  }

  return (
    <section className="space-y-5">
      {comparisonItems.length > 0 ? (
        <div className={cosplayWorkspaceSurfaceClass}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground/88">Comparar visualmente</h3>
            <button
              type="button"
              className="text-xs text-[#ffb7d5] hover:underline"
              onClick={() => lightbox.open(comparisonUrls, 0, "Comparação de cosplay")}
            >
              Abrir todas
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {comparisonItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className="group overflow-hidden rounded-xl border border-foreground/10 bg-black/20 text-left transition hover:border-[#ffb7d5]/35"
                onClick={() => lightbox.open(comparisonUrls, index, item.label)}
              >
                <img src={item.url} alt={item.label} className="aspect-[3/4] w-full object-cover transition group-hover:scale-[1.02]" />
                <p className="truncate px-2 py-1.5 text-xs text-foreground/65">{item.label}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className={cosplayWorkspaceSurfaceClass}>
        <CosplayCreateSection
          label={editingId ? "Editar opção" : "Nova opção de cosplay"}
          open={open}
          onOpenChange={(next) => {
            if (next) {
              if (!editingId) resetForm();
              setOpen(true);
            } else {
              resetForm();
              setOpen(false);
            }
          }}
        >
          {(close) => (
            <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Loja" className="sm:col-span-2">
                  <input className={cosplayInputClass} value={form.shop_name} onChange={(e) => setForm((c) => ({ ...c, shop_name: e.target.value }))} />
                </Field>
                <Field label="Link da loja" className="sm:col-span-2">
                  <input className={cosplayInputClass} value={form.link} onChange={(e) => setForm((c) => ({ ...c, link: e.target.value }))} />
                </Field>
                <Field label="Preço">
                  <input
                    className={cosplayInputClass}
                    inputMode="decimal"
                    placeholder="R$ 0,00"
                    value={form.price}
                    onChange={(e) => setForm((c) => ({ ...c, price: maskCurrencyBrlInput(e.target.value) }))}
                  />
                </Field>
                <Field label="Observações" className="sm:col-span-2">
                  <input className={cosplayInputClass} value={form.notes} onChange={(e) => setForm((c) => ({ ...c, notes: e.target.value }))} />
                </Field>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    className={cosplayButtonClass}
                    disabled={isPending || !form.shop_name.trim()}
                    onClick={() =>
                      startTransition(async () => {
                        await upsertCosplayClothingOptionAction(projectId, {
                          ...(editingId ? { id: editingId } : {}),
                          shop_name: form.shop_name,
                          link: form.link,
                          preview_image_url: form.preview_image_url,
                          price: parseCurrencyBrl(form.price),
                          notes: form.notes
                        });
                        resetForm();
                        setOpen(false);
                        close();
                        onSaved();
                      })
                    }
                  >
                    Salvar
                  </button>
                </div>
              </div>
              <CosplayImageUploadField
                label="Preview do cosplay"
                value={form.preview_image_url || null}
                onChange={(url) => setForm((c) => ({ ...c, preview_image_url: url ?? "" }))}
                onUpload={(file) => uploadCosplayFile(projectId, file)}
                previewSize="compact"
              />
            </div>
          )}
        </CosplayCreateSection>

        <div className="mt-4 space-y-3">
          {options.map((option) => (
            <div key={option.id} className={`${cosplayWorkspaceItemClass} flex flex-wrap gap-3`}>
              {option.preview_image_url ? (
                <CosplayPreviewThumb
                  src={option.preview_image_url}
                  onClick={() => {
                    const index = comparisonItems.findIndex((item) => item.id === option.id);
                    lightbox.open(comparisonUrls.length ? comparisonUrls : option.preview_image_url!, Math.max(index, 0), option.shop_name);
                  }}
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground/90">{option.shop_name}</p>
                <p className="text-xs text-foreground/45">{formatCurrency(Number(option.price ?? 0))}</p>
                {option.link ? (
                  <a href={option.link} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-[#ffb7d5] hover:underline">
                    Ver loja
                  </a>
                ) : null}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-[#ffb7d5]"
                  onClick={() => {
                    setEditingId(option.id);
                    setForm({
                      shop_name: option.shop_name,
                      link: option.link ?? "",
                      preview_image_url: option.preview_image_url ?? "",
                      price: formatCurrencyInput(option.price),
                      notes: option.notes ?? ""
                    });
                    setOpen(true);
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="text-xs text-foreground/40 hover:text-red-300"
                  onClick={() => {
                    setPendingDeleteOptionId(option.id);
                    setPendingDeleteOptionName(option.shop_name);
                  }}
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={pendingDeleteOptionId != null}
        tone="danger"
        title="Excluir opção"
        description={pendingDeleteOptionName ? `Excluir "${pendingDeleteOptionName}"?` : ""}
        confirmLabel="Excluir"
        isPending={isPending}
        onClose={() => {
          setPendingDeleteOptionId(null);
          setPendingDeleteOptionName("");
        }}
        onConfirm={() => {
          if (!pendingDeleteOptionId) return;
          startTransition(async () => {
            await deleteCosplayClothingOptionAction(projectId, pendingDeleteOptionId);
            setPendingDeleteOptionId(null);
            setPendingDeleteOptionName("");
            onSaved();
          });
        }}
      />
    </section>
  );
}

function ConstructionHubBody({
  projectId,
  bundle,
  section,
  onSectionChange,
  isPending,
  startTransition,
  onSaved
}: {
  projectId: string;
  bundle: CosplayProjectBundle;
  section: CosplayConstructionSectionId;
  onSectionChange: (section: CosplayConstructionSectionId) => void;
  isPending: boolean;
  startTransition: (fn: () => Promise<void>) => void;
  onSaved: () => void;
}) {
  const panelProps = { projectId, isPending, startTransition, onSaved };

  return (
    <CosplayWorkspaceShell
      title="Ateliê de construção"
      subtitle="Materiais, tecidos, peruca, maquiagem e cosplay"
      dataTour="construction-hub"
      helpTitle="Produção do cosplay"
      helpContent={<p>Organize materiais, tecidos, peruca, maquiagem e opções de cosplay em um fluxo único.</p>}
      subnav={
        <div className={cosplayTabNavShellClass}>
          <div className={cosplayTabNavClass}>
            {COSPLAY_CONSTRUCTION_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSectionChange(item.id)}
                className={`${cosplayTabButtonClass} ${
                  section === item.id
                    ? "bg-[#ffb7d5]/18 text-[#ffd6e7] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "text-foreground/50 hover:bg-foreground/6 hover:text-foreground/78"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {section === "materiais" ? (
        <MaterialsSection {...panelProps} materials={bundle.materials} stlFiles={bundle.stlFiles} />
      ) : null}
      {section === "tecidos" ? <FabricsSection {...panelProps} fabrics={bundle.fabrics} /> : null}
      {section === "peruca" ? <WigSection {...panelProps} wigItems={bundle.wigItems} /> : null}
      {section === "maquiagem" ? <MakeupSection {...panelProps} makeupImages={bundle.makeupImages} /> : null}
      {section === "compras" ? <CosplaySection {...panelProps} options={bundle.clothingOptions} /> : null}
    </CosplayWorkspaceShell>
  );
}

export function ConstructionHub({
  projectId,
  bundle,
  section,
  onSectionChange,
  isPending,
  startTransition,
  onSaved
}: {
  projectId: string;
  bundle: CosplayProjectBundle;
  section: CosplayConstructionSectionId;
  onSectionChange: (section: CosplayConstructionSectionId) => void;
  isPending: boolean;
  startTransition: (fn: () => Promise<void>) => void;
  onSaved: () => void;
}) {
  return (
    <CosplayLightboxProvider>
      <ConstructionHubBody
        projectId={projectId}
        bundle={bundle}
        section={section}
        onSectionChange={onSectionChange}
        isPending={isPending}
        startTransition={startTransition}
        onSaved={onSaved}
      />
    </CosplayLightboxProvider>
  );
}
