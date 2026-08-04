"use client";
import { useState } from "react";
import { Box, Flex, Text, Button } from "@chakra-ui/react";
import {
  LayoutList, Plus, RotateCcw, Pencil, Trash2,
  X, Link2, Check, AlertTriangle,
} from "lucide-react";

import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import type { HeaderNode, HeaderResponse } from "../type/Header";

// ─── Service interface ────────────────────────────────────────────────────────

export interface NavigationService {
  getAll: () => Promise<any>;
  create: (data: HeaderNode) => Promise<any>;
  update: (id: number, data: HeaderNode) => Promise<any>;
  deleteById: (id: number) => Promise<any>;
}

export interface NavigationMasterProps {
  title?: string;
  description?: string;
  queryKey: readonly string[];
  service: NavigationService;
}

// ─── Tree helpers ─────────────────────────────────────────────────────────────

const emptyNode = (): HeaderNode => ({
  label: "",
  link: "",
  displayOrder: 1,
  active: true,
  subLayers: [],
});

function assignLayers(node: HeaderNode, depth = 1): HeaderNode {
  return {
    ...node,
    layer: depth,
    subLayers: node.subLayers.map((c) => assignLayers(c, depth + 1)),
  };
}

function updateAt(node: HeaderNode, path: number[], patch: Partial<HeaderNode>): HeaderNode {
  if (path.length === 0) return { ...node, ...patch };
  const [i, ...rest] = path;
  return {
    ...node,
    subLayers: node.subLayers.map((c, idx) =>
      idx === i ? updateAt(c, rest, patch) : c
    ),
  };
}

function addChildAt(node: HeaderNode, path: number[]): HeaderNode {
  if (path.length === 0)
    return { ...node, subLayers: [...node.subLayers, emptyNode()] };
  const [i, ...rest] = path;
  return {
    ...node,
    subLayers: node.subLayers.map((c, idx) =>
      idx === i ? addChildAt(c, rest) : c
    ),
  };
}

function removeAt(node: HeaderNode, path: number[]): HeaderNode {
  if (path.length === 1)
    return {
      ...node,
      subLayers: node.subLayers.filter((_, idx) => idx !== path[0]),
    };
  const [i, ...rest] = path;
  return {
    ...node,
    subLayers: node.subLayers.map((c, idx) =>
      idx === i ? removeAt(c, rest) : c
    ),
  };
}

function responseToNode(r: HeaderResponse): HeaderNode {
  return {
    label: r.label,
    link: r.link,
    displayOrder: r.displayOrder ?? 1,
    active: r.active ?? true,
    subLayers: r.subLayers.map(responseToNode),
  };
}

// ─── Flat table row ───────────────────────────────────────────────────────────

interface FlatHeader {
  id: number;
  label: string;
  link: string;
  layer: number;
  depth: number;
  active?: boolean;
  hasChildren: boolean;
  isRoot: boolean;
  _raw: HeaderResponse;
}

function flattenHeaders(nodes: HeaderResponse[], depth = 0): FlatHeader[] {
  return nodes.flatMap((node) => [
    {
      id: node.id,
      label: node.label,
      link: node.link,
      layer: node.layer,
      depth,
      active: node.active,
      hasChildren: node.subLayers.length > 0,
      isRoot: depth === 0,
      _raw: node,
    },
    ...flattenHeaders(node.subLayers, depth + 1),
  ]);
}

// ─── Layer palette ────────────────────────────────────────────────────────────

const LAYER_COLORS  = ["#7c3aed", "#2563eb", "#059669", "#d97706"];
const LAYER_BG      = ["#f5f3ff", "#eff6ff", "#f0fdf4", "#fffbeb"];
const LAYER_BORDER  = ["#ddd6fe", "#bfdbfe", "#bbf7d0", "#fde68a"];

// ─── Tiny shared components ───────────────────────────────────────────────────

function FL({ children, required }: { children: string; required?: boolean }) {
  return (
    <Text
      fontSize="2xs" fontWeight="bold" color="text.muted"
      textTransform="uppercase" letterSpacing="wider" mb={1}
    >
      {children}
      {required && <Text as="span" color="red.500" ml="2px">*</Text>}
    </Text>
  );
}

function ActiveToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "4px 12px", borderRadius: 999,
        border: `1px solid ${value ? "#7c3aed" : "#d1d5db"}`,
        background: value ? "#f5f3ff" : "#f9fafb",
        color: value ? "#7c3aed" : "#6b7280",
        fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
      }}
    >
      <span
        style={{
          display: "inline-block", width: 8, height: 8, borderRadius: "50%",
          background: value ? "#7c3aed" : "#d1d5db", transition: "background 0.15s",
        }}
      />
      {value ? "Active" : "Inactive"}
    </button>
  );
}

// ─── Tree node editor (recursive) ─────────────────────────────────────────────

interface TreeNodeEditorProps {
  node: HeaderNode;
  path: number[];
  depth: number;
  onUpdate: (path: number[], patch: Partial<HeaderNode>) => void;
  onAddChild: (path: number[]) => void;
  onRemove: (path: number[]) => void;
}

function TreeNodeEditor({ node, path, depth, onUpdate, onAddChild, onRemove }: TreeNodeEditorProps) {
  const color   = LAYER_COLORS[depth] ?? "#6b7280";
  const bg      = LAYER_BG[depth]     ?? "#f9fafb";
  const borderC = LAYER_BORDER[depth] ?? "#e5e7eb";
  const isRoot  = depth === 0;

  return (
    <Box>
      <Box bg={bg} border="1px solid" borderColor={borderC} borderRadius="md" p={3} mb={2}>

        {/* Layer strip */}
        <Flex align="center" gap={2} mb={3}>
          <Box
            w="6px" h="6px" borderRadius="full" flexShrink={0}
            style={{ background: color }}
          />
          <Text
            fontSize="2xs" fontWeight="bold"
            textTransform="uppercase" letterSpacing="wider"
            style={{ color }}
          >
            Layer {depth + 1}
          </Text>

          {/* Remove button — only for non-root nodes */}
          {!isRoot && (
            <button
              type="button"
              onClick={() => onRemove(path)}
              style={{
                marginLeft: "auto", display: "flex", alignItems: "center",
                gap: 3, padding: "2px 8px", borderRadius: 6,
                border: "1px solid #fecaca", background: "#fef2f2",
                color: "#dc2626", fontSize: 10, fontWeight: 600, cursor: "pointer",
              }}
            >
              <X size={10} /> Remove
            </button>
          )}
        </Flex>

        {/* Fields */}
        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={2}>
          <Box>
            <FL required>Label</FL>
            <CapitalizedInput
              field="label"
              value={node.label}
              onChange={(_, v) => onUpdate(path, { label: String(v) })}
              size="sm"
              isCapitalized={false}
              placeholder="e.g. Category"
            />
          </Box>
          <Box>
            
          </Box>

          <Box>
            <FL required>Link / URL</FL>
            <CapitalizedInput
              field="link"
              value={node.link}
              onChange={(_, v) => onUpdate(path, { link: String(v) })}
              size="sm"
              isCapitalized={false}
              placeholder="e.g. /product"
            />
          </Box>
          <Box>
            <FL>Display Order</FL>
            <CapitalizedInput
              field="displayOrder"
              value={String(node.displayOrder)}
              onChange={(_, v) => onUpdate(path, { displayOrder: Number(v) })}
              size="sm"
              type="number"
            />
          </Box>
          <Box>
            <FL>Status</FL>
            <ActiveToggle value={node.active} onChange={(v) => onUpdate(path, { active: v })} />
          </Box>
        </Box>

        {/* Add child — max 4 layers */}
        {depth < 3 && (
          <Flex mt={3}>
            <button
              type="button"
              onClick={() => onAddChild(path)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "3px 10px", borderRadius: 999,
                border: `1px dashed ${color}`, background: "transparent",
                color, fontSize: 10, fontWeight: 700, cursor: "pointer",
              }}
            >
              <Plus size={10} /> Add Sub-layer
            </button>
          </Flex>
        )}
      </Box>

      {/* Recursive children */}
      {node.subLayers.length > 0 && (
        <Box ml={5} pl={4} borderLeft="2px solid" borderColor={borderC}>
          {node.subLayers.map((child, i) => (
            <TreeNodeEditor
              key={i}
              node={child}
              path={[...path, i]}
              depth={depth + 1}
              onUpdate={onUpdate}
              onAddChild={onAddChild}
              onRemove={onRemove}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

// ─── Table column builder ─────────────────────────────────────────────────────

function buildColumns(
  onEdit: (row: FlatHeader) => void,
  onDelete: (row: FlatHeader) => void,
): TableColumn<FlatHeader>[] {
  return [
    {
      key: "index",
      label: "#",
      width: "48px",
      render: (_, i) => (
        <Flex
          w={6} h={6} borderRadius="full" bg="bg.brandSubtle"
          align="center" justify="center"
          fontSize="2xs" fontWeight="bold" color="text.secondaryBrand"
        >
          {String(i + 1).padStart(2, "0")}
        </Flex>
      ),
    },
    {
      key: "label",
      label: "Label",
      sortable: true,
      render: (row) => {
        const color   = LAYER_COLORS[row.depth] ?? "#6b7280";
        const indent  = row.depth * 20;
        return (
          <Flex align="center" gap={0} style={{ paddingLeft: indent }}>
            {row.depth > 0 && (
              <Box mr={2} flexShrink={0} style={{ color: LAYER_BORDER[row.depth - 1] ?? "#e5e7eb" }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 0 L1 7 L14 7" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </Box>
            )}
            <Box
              w="7px" h="7px" borderRadius="full" mr={2} flexShrink={0}
              style={{ background: color }}
            />
            <Text
              fontSize="xs"
              fontWeight={row.isRoot ? "bold" : "medium"}
              color="text.primary"
            >
              {row.label}
            </Text>
          </Flex>
        );
      },
    },
    {
      key: "link",
      label: "Link",
      sortable: true,
      render: (row) => (
        <Flex align="center" gap={1}>
          <Link2 size={11} color="#9ca3af" />
          <Text fontSize="xs" color="text.secondary">{row.link}</Text>
        </Flex>
      ),
    },
    {
      key: "layer",
      label: "Layer",
      width: "70px",
      align: "center",
      render: (row) => {
        const color = LAYER_COLORS[row.depth] ?? "#6b7280";
        const bg    = LAYER_BG[row.depth]     ?? "#f9fafb";
        const bdr   = LAYER_BORDER[row.depth] ?? "#e5e7eb";
        return (
          <Box
            display="inline-block" px={2} py="2px" borderRadius="full"
            style={{ background: bg, border: `1px solid ${bdr}`, color, fontWeight: 700, fontSize: 10 }}
          >
            L{row.layer}
          </Box>
        );
      },
    },
    {
      key: "active",
      label: "Status",
      width: "90px",
      align: "center",
      render: (row) => {
        const on = row.active !== false;
        return (
          <Flex
            align="center" gap={1} display="inline-flex"
            px={2} py="2px" borderRadius="full"
            bg={on ? "#f5f3ff" : "#f9fafb"}
            border="1px solid"
            borderColor={on ? "#ddd6fe" : "#e5e7eb"}
          >
            {on
              ? <Check size={10} color="#7c3aed" />
              : <X    size={10} color="#9ca3af" />}
            <Text
              fontSize="2xs" fontWeight="700"
              color={on ? "#7c3aed" : "#9ca3af"}
            >
              {on ? "Active" : "Inactive"}
            </Text>
          </Flex>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (row) => (
        <Flex gap={1.5} justify="flex-end" align="center">
          {/* Edit — root only (full tree edit) */}
          {row.isRoot && (
            <button
              type="button"
              onClick={() => onEdit(row)}
              style={{
                display: "flex", alignItems: "center", gap: 4,
                padding: "3px 10px", borderRadius: 999,
                border: "1px solid var(--chakra-colors-border-emphasis)",
                background: "transparent",
                color: "var(--chakra-colors-text-secondary)",
                fontSize: 10, fontWeight: 600, cursor: "pointer",
              }}
            >
              <Pencil size={10} /> Edit
            </button>
          )}

          {/* Delete */}
          {row.hasChildren ? (
            /* Blocked: children must be deleted first */
            <Flex
              align="center" gap={1} display="inline-flex"
              px={2} py="3px" borderRadius={999}
              border="1px solid #fde68a" bg="#fffbeb"
              title="Delete all sub-layers first before deleting this item"
              style={{ cursor: "not-allowed" }}
            >
              <AlertTriangle size={10} color="#d97706" />
              <Text fontSize="2xs" fontWeight="700" color="#d97706">
                Delete children first
              </Text>
            </Flex>
          ) : (
            <button
              type="button"
              onClick={() => onDelete(row)}
              style={{
                display: "flex", alignItems: "center", gap: 3,
                padding: "3px 8px", borderRadius: 999,
                border: "1px solid #fecaca", background: "#fef2f2",
                color: "#dc2626", fontSize: 10, fontWeight: 600, cursor: "pointer",
              }}
            >
              <Trash2 size={10} /> Delete
            </button>
          )}
        </Flex>
      ),
    },
  ];
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function NavigationMaster({
  title = "Header Management",
  description = "Build and manage navigation header menus",
  queryKey,
  service,
}: NavigationMasterProps) {
  const [tree,   setTree]   = useState<HeaderNode>(emptyNode());
  const [editId, setEditId] = useState<number | null>(null);

  const { data: apiData, isLoading } = useApiQuery<HeaderResponse[]>(queryKey, service.getAll);
  const records: HeaderResponse[] = apiData?.data ?? [];

  const createMutation = useApiMutation<HeaderResponse, HeaderNode>(
    service.create,
    { invalidateKeys: [queryKey] },
  );
  const updateMutation = useApiMutation<HeaderResponse, { id: number; data: HeaderNode }>(
    (p) => service.update(p.id, p.data),
    { invalidateKeys: [queryKey] },
  );
  const deleteMutation = useApiMutation<void, number>(
    service.deleteById,
    { invalidateKeys: [queryKey] },
  );

  const reset = () => { setTree(emptyNode()); setEditId(null); };

  const handleUpdate   = (path: number[], patch: Partial<HeaderNode>) =>
    setTree((prev) => updateAt(prev, path, patch));
  const handleAddChild = (path: number[]) =>
    setTree((prev) => addChildAt(prev, path));
  const handleRemove   = (path: number[]) =>
    setTree((prev) => removeAt(prev, path));

  const handleSave = () => {
    if (!tree.label.trim()) return;
    const payload = assignLayers(tree);
    if (editId !== null) {
      updateMutation.mutate({ id: editId, data: payload }, { onSuccess: reset });
    } else {
      createMutation.mutate(payload, { onSuccess: reset });
    }
  };

  const handleEdit = (row: FlatHeader) => {
    setTree(responseToNode(row._raw));
    setEditId(row._raw.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (row: FlatHeader) => {
    if (row.hasChildren) return;
    deleteMutation.mutate(row.id);
  };

  const isSaving   = createMutation.isPending || updateMutation.isPending;
  const flatRows   = flattenHeaders(records);
  const totalCount = flatRows.length;
  const columns    = buildColumns(handleEdit, handleDelete);
  const noun       = title.split(" ")[0]; // "Header" or "Footer"

  return (
    <Box bg="bg.surface" minH="100vh" p={5}>

      {/* ── Page Header ──────────────────────────────────────────────── */}
      <Flex align="center" justify="space-between" mb={6}>
        <Flex align="center" gap={3}>
          <Flex
            w={10} h={10} bg="bg.brand" borderRadius="md"
            align="center" justify="center" color="white" flexShrink={0}
          >
            <LayoutList size={18} />
          </Flex>
          <Box>
            <Text fontSize="md" fontWeight="bold" color="text.primary" lineHeight="1.2">
              {title}
            </Text>
            <Text fontSize="2xs" color="text.muted">{description}</Text>
          </Box>
        </Flex>
        <Box px={3} py={1} bg="bg.brandSubtle" borderRadius="full" border="1px solid" borderColor="border.focus">
          <Text fontSize="2xs" fontWeight="bold" color="text.brand">
            {totalCount} total items
          </Text>
        </Box>
      </Flex>

      {/* ── Form Card ────────────────────────────────────────────────── */}
      <Box
        bg="bg.card" border="1px solid" borderColor="border.card"
        borderRadius="lg" overflow="hidden" boxShadow="sm" mb={4}
      >
        <Flex
          align="center" gap={2} px={4} py="10px"
          bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus"
        >
          <Box color="text.brand" display="flex"><LayoutList size={13} /></Box>
          <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
            {editId !== null ? `Edit ${noun} Tree` : `New ${noun} Tree`}
          </Text>
          <Text fontSize="2xs" color="text.muted" ml={2}>
            — build the full navigation tree and save it at once
          </Text>
        </Flex>

        <Box p={4}>
          <TreeNodeEditor
            node={tree}
            path={[]}
            depth={0}
            onUpdate={handleUpdate}
            onAddChild={handleAddChild}
            onRemove={handleRemove}
          />

          <Flex gap={2} justify="flex-end" mt={4} flexWrap="wrap">
            {editId !== null && (
              <Button
                size="xs" borderRadius="full" variant="outline" onClick={reset}
                fontSize="2xs" color="text.secondary" borderColor="border.emphasis"
              >
                Cancel
              </Button>
            )}
            <Button
              size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
              bg="transparent" color="text.secondary"
              borderWidth="1px" borderColor="border.emphasis"
              gap={1.5} onClick={reset} _hover={{ bg: "bg.subtle" }}
            >
              <RotateCcw size={11} /> Reset
            </Button>
            <Button
              size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
              bg="bg.brand" color="white" gap={1.5}
              onClick={handleSave} loading={isSaving}
              _hover={{ bg: "bg.darkBrand" }}
            >
              <Plus size={11} />
              {editId !== null ? `Update ${noun}` : `Save ${noun}`}
            </Button>
          </Flex>
        </Box>
      </Box>

      {/* ── Records Table ─────────────────────────────────────────────── */}
      <DataTable<FlatHeader>
        title={`Saved ${noun}s`}
        subtitle="Rows with children must have all sub-layers deleted before they can be removed"
        columns={columns}
        data={flatRows}
        rowKey={(r) => r.id}
        loading={isLoading}
        searchable
        searchPlaceholder="Search label or link…"
        searchKeys={["label", "link"]}
        emptyText={`No ${noun.toLowerCase()}s yet. Add one above.`}
        pageSize={20}
        compact
        striped
      />
    </Box>
  );
}
