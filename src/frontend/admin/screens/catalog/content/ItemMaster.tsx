"use client";

import { useState } from "react";
import { Box, Flex, Text, Button, Input } from "@chakra-ui/react";
import { Plus } from "lucide-react";

import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useGetAllItems, useCreateItem, useUpdateItem } from "../hook";
import { ItemMasterRow } from "../type/Catalog";

const EMPTY: Partial<ItemMasterRow> = { itemName: "", shortName: "", metalId: "G", active: "Y" };

export default function ItemMasterPage() {
    const { data, isLoading, refetch } = useGetAllItems();
    const { mutate: createItem, isPending: creating } = useCreateItem();
    const { mutate: updateItem, isPending: updating } = useUpdateItem();

    const [form, setForm] = useState<Partial<ItemMasterRow>>(EMPTY);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [error, setError] = useState("");

    const rows = data?.data ?? [];

    const resetForm = () => {
        setForm(EMPTY);
        setEditingId(null);
    };

    const handleEdit = (row: ItemMasterRow) => {
        setEditingId(row.itemId);
        setForm({ itemName: row.itemName, shortName: row.shortName ?? "", metalId: row.metalId ?? "G", active: row.active ?? "Y" });
    };

    const handleSubmit = () => {
        setError("");
        if (!form.itemName?.trim()) {
            setError("Item name is required");
            return;
        }

        if (editingId != null) {
            updateItem(
                { itemId: editingId, payload: form },
                { onSuccess: () => { resetForm(); refetch(); }, onError: (e) => setError(e.message) }
            );
        } else {
            createItem(
                form,
                { onSuccess: () => { resetForm(); refetch(); }, onError: (e) => setError(e.message) }
            );
        }
    };

    const columns: TableColumn<ItemMasterRow>[] = [
        { key: "itemId", label: "ID", width: "70px" },
        { key: "itemName", label: "Item Name" },
        { key: "shortName", label: "Short Name" },
        {
            key: "metalId", label: "Metal",
            render: (row) => (row.metalId === "S" ? "Silver" : row.metalId === "G" ? "Gold" : row.metalId ?? "-"),
        },
        {
            key: "active", label: "Active",
            render: (row) => (row.active === "N" ? "No" : "Yes"),
        },
        {
            key: "actions", label: "", width: "90px",
            render: (row) => (
                <Button size="xs" variant="outline" onClick={() => handleEdit(row)}>Edit</Button>
            ),
        },
    ];

    return (
        <Box p={6}>
            <Flex justify="space-between" align="center" mb={4}>
                <Text fontSize="xl" fontWeight={700}>Item Master</Text>
            </Flex>

            <Box bg="bg.card" border="1px solid" borderColor="border.default" borderRadius="lg" p={5} mb={6}>
                <Text fontWeight={600} mb={3}>{editingId != null ? `Edit item #${editingId}` : "New item"}</Text>
                <Flex gap={3} flexWrap="wrap" align="flex-end">
                    <Box>
                        <Text fontSize="sm" mb={1}>Item name</Text>
                        <Input
                            value={form.itemName ?? ""}
                            onChange={(e) => setForm((f) => ({ ...f, itemName: e.target.value }))}
                            placeholder="e.g. Ring"
                            w="220px"
                        />
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Short name</Text>
                        <Input
                            value={form.shortName ?? ""}
                            onChange={(e) => setForm((f) => ({ ...f, shortName: e.target.value }))}
                            placeholder="e.g. RNG"
                            w="160px"
                        />
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Metal</Text>
                        <select
                            value={form.metalId ?? "G"}
                            onChange={(e) => setForm((f) => ({ ...f, metalId: e.target.value }))}
                            style={{ height: 36, borderRadius: 6, border: "1px solid var(--chakra-colors-border-default)", padding: "0 8px" }}
                        >
                            <option value="G">Gold</option>
                            <option value="S">Silver</option>
                        </select>
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Active</Text>
                        <select
                            value={form.active ?? "Y"}
                            onChange={(e) => setForm((f) => ({ ...f, active: e.target.value }))}
                            style={{ height: 36, borderRadius: 6, border: "1px solid var(--chakra-colors-border-default)", padding: "0 8px" }}
                        >
                            <option value="Y">Yes</option>
                            <option value="N">No</option>
                        </select>
                    </Box>
                    <Button
                        colorPalette="purple"
                        onClick={handleSubmit}
                        loading={creating || updating}
                        gap={2}
                    >
                        <Plus size={14} />
                        {editingId != null ? "Save changes" : "Create item"}
                    </Button>
                    {editingId != null && (
                        <Button variant="ghost" onClick={resetForm}>Cancel</Button>
                    )}
                </Flex>
                {error && <Text color="state.error" fontSize="sm" mt={2}>{error}</Text>}
            </Box>

            <DataTable
                columns={columns}
                data={rows}
                loading={isLoading}
                rowKey={(row) => row.itemId}
                searchable
                searchKeys={["itemName", "shortName"]}
                title="Items"
            />
        </Box>
    );
}
