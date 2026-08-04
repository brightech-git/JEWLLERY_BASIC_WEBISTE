"use client"

import { Box, Flex, Text, Input } from "@chakra-ui/react"
import React, { useState, useRef, useEffect } from "react"
import { LuMapPin, LuNavigation } from "react-icons/lu"
import { useBreakpointValue } from "@chakra-ui/react"

// ─── Types ────────────────────────────────────────────────────────────────────
export interface PincodeModalProps {
    pincode?: string
    storeName?: string
    storeDistance?: string
    onPincodeChange?: (pincode: string) => void
}

type ModalView = "nearest_store" | "fastest_delivery"

type ModalContentProps = {
    view: ModalView
    setView: React.Dispatch<React.SetStateAction<ModalView>>
    inputVal: string
    setInputVal: React.Dispatch<React.SetStateAction<string>>
    handleChange: () => void
    hasPin: boolean
    storeName: string
    storeDistance: string
}


function ModalContent({
    view,
    setView,
    inputVal,
    setInputVal,
    handleChange,
    hasPin,
    storeName,
    storeDistance,
}: ModalContentProps){
return(
    <Box>
        {/* Header */}
        <Box p={5} pb={3} textAlign="center">
            <Text fontSize="fluid-md" fontWeight="bold" color="text.primary" fontFamily="heading" mb={1}>
                Your PIN Code unlocks
            </Text>
            <Text fontSize="fluid-xs" color="text.secondary" fontFamily="body" lineHeight="1.5">
                Fastest delivery date, Try-at-Home availability,
                Nearest store and In-store design!
            </Text>
        </Box>

        {/* View toggle icon area */}
        <Flex justifyContent="center" py={4}>
            <Box
                w="80px"
                h="80px"
                bg={view === "fastest_delivery" ? "bg.brandSubtle" : "orange.50"}
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                onClick={() => setView(v => v === "fastest_delivery" ? "nearest_store" : "fastest_delivery")}
                transition="background 0.2s"
                fontSize="40px"
            >
                {view === "fastest_delivery" ? "🚚" : "🏪"}
            </Box>
        </Flex>
        <Text textAlign="center" fontSize="fluid-xs" fontWeight="semibold"
            color={view === "fastest_delivery" ? "brand.primary" : "orange.500"} fontFamily="body" mb={4}>
            {view === "fastest_delivery" ? "Fastest Delivery Date" : "Nearest Store"}
        </Text>

        {/* Pincode input */}
        <Box px={4} pb={2}>
            <Flex
                border="1.5px solid"
                borderColor="border.default"
                borderRadius="12px"
                alignItems="center"
                px={3}
                py={2}
                gap={2}
                _focusWithin={{ borderColor: "gold.400" }}
                transition="border-color 0.15s"
            >
                <LuNavigation size={16} color="var(--chakra-colors-brand-primary)" />
                <Input
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    onKeyDown={(e) => e.key === "Enter" && handleChange()}
                    placeholder="Enter Pincode"
                    border="none"
                    outline="none"
                    bg="transparent"
                    flex="1"
                    fontSize="fluid-sm"
                    fontFamily="body"
                    color="text.primary"
                    _placeholder={{ color: "text.placeholder" }}
                    _focus={{ boxShadow: "none", border: "none" }}
                    p={0}
                />
                <Text
                    as="button"
                    fontSize="fluid-xs"
                    fontWeight="semibold"
                    color="brand.primary"
                    cursor="pointer"
                    _hover={{ color: "brand.hover" }}
                    letterSpacing="wide"
                    onClick={handleChange}
                    fontFamily="body"
                >
                    {hasPin ? "CHANGE" : "APPLY"}
                </Text>
            </Flex>
        </Box>

        {/* Nearest store info */}
        {hasPin && storeName && (
            <Box mx={4} mb={4} mt={2} bg="orange.50" borderRadius="12px" p={3}>
                <Flex alignItems="center" gap={3}>
                    <Box
                        bg="orange.500"
                        color="text.inverse"
                        borderRadius="8px"
                        w="36px"
                        h="36px"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="10px"
                        fontWeight="bold"
                        fontFamily="body"
                        flexShrink={0}
                        flexDir="column"
                        lineHeight="1.1"
                    >
                        <Text>{storeDistance}</Text>
                        <Text>KM</Text>
                    </Box>
                    <Box>
                        <Text fontSize="9px" color="text.muted" fontFamily="body">Nearest Store</Text>
                        <Flex alignItems="center" gap={1}>
                            <Text fontSize="fluid-xs" fontWeight="semibold" color="text.primary" fontFamily="body">
                                {storeName}
                            </Text>
                            <Text color="text.muted">›</Text>
                        </Flex>
                    </Box>
                </Flex>
            </Box>
        )}
    </Box>
)
}

// ─── Component ────────────────────────────────────────────────────────────────
export const PincodeModal = ({
    pincode: initialPincode = "",
    storeName = "",
    storeDistance = "",
    onPincodeChange,
}: PincodeModalProps) => {
    const [open, setOpen] = useState(false)
    const [pincode, setPincode] = useState(initialPincode)
    const [inputVal, setInputVal] = useState(initialPincode)
    const [view, setView] = useState<ModalView>("fastest_delivery")
    const ref = useRef<HTMLDivElement>(null)

    const isMobile = useBreakpointValue({ base: true, md: false })

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [])

    const handleChange = () => {
        if (inputVal.length === 6) {
            setPincode(inputVal)
            onPincodeChange?.(inputVal)
            setOpen(false)
        }
    }

    const hasPin = !!pincode

    return (
        <Box position="relative" ref={ref}>
            {/* Trigger */}
            <Flex
                alignItems="center"
                gap={1}
                cursor="pointer"
                onClick={() => setOpen((v) => !v)}
                _hover={{ "& .pin-text": { textDecoration: "underline" } }}
            >
                <LuMapPin size={14} color="var(--chakra-colors-text-muted)" />
                <Box>
                    {hasPin ? (
                        <>
                            <Text fontSize="10px" color="text.muted" fontFamily="body" letterSpacing="wide">
                                {storeName ? `Store: ${storeName}` : "Delivery & Stores"}
                            </Text>
                            <Flex alignItems="center" gap={1}>
                                <Text
                                    className="pin-text"
                                    fontSize="fluid-xs"
                                    color="text.brand"
                                    fontWeight="semibold"
                                    fontFamily="body"
                                >
                                    Delivering to {pincode}
                                </Text>
                                <Box color="brand.primary" fontSize="10px">✏️</Box>
                            </Flex>
                        </>
                    ) : (
                        <>
                            <Text fontSize="10px" color="text.muted" fontFamily="body" letterSpacing="wide">
                                Delivery &amp; Stores
                            </Text>
                            <Text
                                className="pin-text"
                                fontSize="fluid-xs"
                                color="text.brand"
                                fontWeight="medium"
                                fontFamily="body"
                            >
                                Enter Pincode
                            </Text>
                        </>
                    )}
                </Box>
            </Flex>

            
            {open && (
                <>
                    {/* ───────────────────────── DESKTOP DROPDOWN ───────────────────────── */}
                    {!isMobile && (
                        <Box
                            position="absolute"
                            top="calc(100% + 12px)"
                            right={0}
                            bg="bg.card"
                            border="1px solid"
                            borderColor="border.default"
                            borderRadius="20px"
                            boxShadow="0 8px 40px rgba(0,0,0,0.14)"
                            w="320px"
                            zIndex={300}
                            overflow="hidden"
                            _before={{
                                content: '""',
                                position: "absolute",
                                top: "-6px",
                                right: "16px",
                                w: "12px",
                                h: "12px",
                                bg: "bg.card",
                                border: "1px solid",
                                borderColor: "border.default",
                                borderBottom: "none",
                                borderRight: "none",
                                transform: "rotate(45deg)",
                            }}
                        >
                            <ModalContent 
                                view={view}
                                setView={setView}
                                inputVal={inputVal}
                                setInputVal={setInputVal}
                                handleChange={handleChange}
                                hasPin={hasPin}
                                storeName={storeName}
                                storeDistance={storeDistance} />
                        </Box>
                    )}

                    {/* ───────────────────────── MOBILE BOTTOM SHEET ───────────────────── */}
                    {isMobile && (
                        <>
                            {/* Backdrop */}
                            <Box
                                position="fixed"
                                inset={0}
                                bg="blackAlpha.600"
                                zIndex="tooltip"

                                onClick={() => setOpen(false)}
                            />

                            {/* Bottom Sheet */}
                            <Box
                                position="fixed"
                                bottom={0}
                                left={0}
                                right={0}
                                bg="bg.card"
                                borderTopRadius="24px"
                                boxShadow="0 -10px 40px rgba(0,0,0,0.2)"
                                zIndex="tooltip"
                                maxH="85vh"
                                overflowY="auto"
                                animation="slideUp 0.25s ease"
                            >
                                <ModalContent
                                    view={view}
                                    setView={setView}
                                    inputVal={inputVal}
                                    setInputVal={setInputVal}
                                    handleChange={handleChange}
                                    hasPin={hasPin}
                                    storeName={storeName}
                                    storeDistance={storeDistance}
                                />
                            </Box>
                        </>
                    )}
                </>
            )}
        </Box>
    )
}

export default PincodeModal