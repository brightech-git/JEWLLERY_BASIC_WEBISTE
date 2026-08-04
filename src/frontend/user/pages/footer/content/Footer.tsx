"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Box, Flex, Text } from "@chakra-ui/react"
import {
    FaFacebook, FaInstagram, FaYoutube, FaWhatsapp, FaXTwitter,
    FaPhone, FaEnvelope, FaLocationDot, FaClock, FaIdCard,
    FaShieldHalved, FaAward, FaTruck, FaLock,
} from "react-icons/fa6"
import { LuChevronDown } from "react-icons/lu"
import { useFooterSections } from "../hook/useFooter"
import { useCompany } from "@/frontend/both/company/hook/useCompany"
import type { FooterResponse } from "../type/Footer"
import type { CompanyRequest } from "@/frontend/both/company/type/Company"
import FooterSkeleton from "./FooterSkeleton"
import { resolveImage } from "@/frontend/user/utils/image/ResolveImage"

// ─── Static data ──────────────────────────────────────────────────────────────

const POLICY_LINKS = [
    { label: "Privacy Policy",     href: "/privacy"         },
    { label: "Terms & Conditions", href: "/terms"           },
    { label: "Refund Policy",      href: "/refund-policy"   },
    { label: "Shipping Policy",    href: "/shipping-policy" },
] as const

const COMPANY_LINKS = [
    { label: "About Us",    href: "/about-us"   },
    { label: "Contact Us",  href: "/contact-us" },
    { label: "Our Story",   href: "/our-story"  },
    // { label: "Careers",     href: "/careers"    },
] as const

// const PAYMENT_METHODS = [
//     "VISA", "Mastercard", "UPI", "RuPay", "Razorpay", "Google Pay",
// ] as const

// const ASSURANCE_ITEMS: { label: string; Icon: React.ElementType }[] = [
//     { label: "BIS Hallmark",    Icon: FaAward        },
//     { label: "ISO Certified",   Icon: FaShieldHalved },
//     { label: "Secure Payments", Icon: FaLock         },
//     { label: "Free Shipping",   Icon: FaTruck        },
// ]

const SOCIAL_LINKS: {
    key: string
    Icon: React.ElementType
    label: string
    getHref: (c: CompanyRequest) => string
}[] = [
    { key: "facebook",  Icon: FaFacebook,  label: "Facebook",  getHref: c => c.facebookUrl  },
    { key: "instagram", Icon: FaInstagram, label: "Instagram", getHref: c => c.instagramUrl },
    { key: "youtube",   Icon: FaYoutube,   label: "YouTube",   getHref: c => c.youtubeUrl   },
    { key: "whatsapp",  Icon: FaWhatsapp,  label: "WhatsApp",  getHref: c => c.whatsappNumber ? `https://wa.me/${c.whatsappNumber}` : "" },
    { key: "twitter",   Icon: FaXTwitter,  label: "Twitter/X", getHref: c => c.twitterXUrl  },
]

// ─── Column heading ───────────────────────────────────────────────────────────

function ColumnHeading({ label }: { label: string }) {
    return (
        <Box mb={2}>
            <Text
                fontFamily="heading"
                fontSize="10px"
                fontWeight="700"
                color="brand.primary"
                textTransform="uppercase"
                letterSpacing="widest"
                mb={2}
            >
                {label}
            </Text>
            <Box w="20px" h="1px" bg="brand.primary" />
        </Box>
    )
}

// ─── Link row (navigation links inside columns) ───────────────────────────────

function NavLink({ href, children, depth = 0 }: {
    href: string
    children: React.ReactNode
    depth?: number
}) {
    return (
        <Link href={href} passHref>
            <Text
                as="span"
                display="inline-block"
                fontSize={depth === 0 ? "sm" : "xs"}
                
                opacity={depth === 0 ? 0.72 : 0.5}
                fontFamily="body"
                lineHeight="relaxed"
                cursor="pointer"
                transition="all 0.2s ease"
                _hover={{ opacity: 1, color: "brand.primary", transform: "translateX(4px)" }}
                _focusVisible={{
                    outline: "2px solid",
                    outlineColor: "brand.primary",
                    outlineOffset: "3px",
                    borderRadius: "sm",
                }}
            >
                {children}
            </Text>
        </Link>
    )
}

// ─── Nested link list ─────────────────────────────────────────────────────────

function NestedLinks({ items, depth = 0 }: {
    items: FooterResponse[] | undefined
    depth?: number
}) {
    if (!items?.length) return null
    return (
        <Flex direction="column" gap={depth === 0 ? 2.5 : 1.5} pl={depth > 0 ? 3 : 0}>
            {items.map(item => (
                <Box key={item.id}>
                    <NavLink href={item.link} depth={depth}>{item.label}</NavLink>
                    {item.subLayers?.length > 0 && (
                        <NestedLinks items={item.subLayers} depth={depth + 1} />
                    )}
                </Box>
            ))}
        </Flex>
    )
}

// ─── Dynamic section column ───────────────────────────────────────────────────

function SectionColumn({ section }: { section: FooterResponse }) {
    return (
        <Box>
            <ColumnHeading label={section.label} />
            <NestedLinks items={section.subLayers} />
        </Box>
    )
}

// ─── Static link column ───────────────────────────────────────────────────────

function StaticLinkColumn({ title, links }: {
    title: string
    links: readonly { label: string; href: string }[]
}) {
    return (
        <Box>
            <ColumnHeading label={title} />
            <Flex direction="column" gap={2.5}>
                {links.map(({ label, href }) => (
                    <NavLink key={href} href={href}>{label}</NavLink>
                ))}
            </Flex>
        </Box>
    )
}

// ─── Social icons row ─────────────────────────────────────────────────────────

function SocialRow({ company }: { company: CompanyRequest }) {
    const active = SOCIAL_LINKS.filter(s => !!s.getHref(company))
    if (!active.length) return null
    return (
        <Flex gap={2.5} flexWrap="wrap">
            {active.map(({ key, Icon, label, getHref }) => (
                <Link key={key} href={getHref(company)} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Flex
                        w="38px" h="38px"
                        alignItems="center" justifyContent="center"
                        borderRadius="full"
                        border="1px solid" borderColor="border.default"
                        
                        fontSize="sm"
                        cursor="pointer"
                        transition="all 0.2s ease"
                        _hover={{
                            bg: "brand.primary",
                            borderColor: "brand.primary",
                            color: "text.inverse",
                            transform: "translateY(-3px) scale(1.1)",
                        }}
                        _focusVisible={{
                            outline: "2px solid",
                            outlineColor: "brand.primary",
                            outlineOffset: "2px",
                        }}
                    >
                        <Icon />
                    </Flex>
                </Link>
            ))}
        </Flex>
    )
}

// ─── Company info panel (left column) ────────────────────────────────────────

function CompanyPanel({ company }: { company: CompanyRequest }) {
    const addressLines = [
        company.addressLine1, company.addressLine2,
        company.addressLine3, company.addressLine4,
        [company.state, company.pincode].filter(Boolean).join(" – "),
    ].filter(Boolean) as string[]

    const firstLetter = company.companyName?.charAt(0) ?? "?"

    return (
        <Flex direction="column" gap={2}>

            {/* Logo + name + description */}
            <Flex direction="column" gap={2}>
                {company.companyLogoPath ? (
                    <Box
                        position="relative" w="64px" h="64px"
                        borderRadius="xl"
                        border="1.5px solid" borderColor="brand.primary"
                        overflow="hidden" flexShrink={0}
                    >
                        <Image
                            src={resolveImage(company.companyLogoPath)}
                            alt={company.companyName ?? ""}
                            fill loading="lazy"
                            style={{ objectFit: "cover" }}
                        />
                    </Box>
                ) : (
                    <Flex
                        w="64px" h="64px"
                        borderRadius="xl"
                        border="1.5px solid" borderColor="brand.primary"
                        alignItems="center" justifyContent="center"
                        bg="bg.brandSubtle" flexShrink={0}
                    >
                        <Text fontWeight="800" fontSize="2xl" color="brand.primary" fontFamily="heading">
                            {firstLetter}
                        </Text>
                    </Flex>
                )}

                <Box>
                    <Text
                        fontFamily="display"
                        fontSize={{ base: "xl", md: "2xl" }}
                        fontWeight="800"
                        // 
                        letterSpacing="-0.02em"
                        lineHeight="tight"
                      
                    >
                        {company.companyName ?? ""}
                    </Text>
                    {/* <Text
                        fontSize="xs"
                        
                        opacity={0.6}
                        fontFamily="body"
                        lineHeight="tall"
                        maxW="240px"
                    >
                        Crafting timeless jewellery since generations. Every piece tells a story of heritage, elegance, and artisanship.
                    </Text> */}
                </Box>
            </Flex>

            {/* Contact details */}
            <Flex direction="column" gap={3}>
                {addressLines.length > 0 && (
                    <Flex gap={2.5} alignItems="flex-start">
                        <Box color="brand.primary" fontSize="xs" mt="3px" flexShrink={0}><FaLocationDot /></Box>
                        <Flex direction="column" gap={0.5}>
                            {addressLines.map((line, i) => (
                                <Text key={i} fontSize="xs" opacity={0.65} fontFamily="body" lineHeight="relaxed">
                                    {line}
                                </Text>
                            ))}
                        </Flex>
                    </Flex>
                )}

                {company.phone && (
                    <Link href={`tel:${company.phone}`}>
                        <Flex gap={2.5} alignItems="center" cursor="pointer" transition="opacity 0.2s" _hover={{ opacity: 1 }}>
                            <Box fontSize="xs" color="brand.primary" flexShrink={0}><FaPhone /></Box>
                            <Text fontSize="xs" opacity={0.65} fontFamily="body">
                                {company.phone}
                            </Text>
                        </Flex>
                    </Link>
                )}

                {company.email && (
                    <Link href={`mailto:${company.email}`}>
                        <Flex gap={2.5} alignItems="center" cursor="pointer" transition="opacity 0.2s" _hover={{ opacity: 1 }}>
                            <Box fontSize="xs" color="brand.primary" flexShrink={0}><FaEnvelope /></Box>
                            <Text fontSize="xs"  opacity={0.65} fontFamily="body">
                                {company.email}
                            </Text>
                        </Flex>
                    </Link>
                )}

                <Flex gap={2.5} alignItems="center">
                    <Box fontSize="xs" color="brand.primary" flexShrink={0}><FaClock /></Box>
                    <Text fontSize="xs"  opacity={0.65} fontFamily="body">
                        Mon – Sat &nbsp;10:00 AM – 8:00 PM
                    </Text>
                </Flex>

                {company.gstNumber && (
                    <Flex gap={2.5} alignItems="center">
                        <Box fontSize="xs" color="brand.primary" flexShrink={0}><FaIdCard /></Box>
                        <Text fontSize="xs"  opacity={0.5} fontFamily="body">
                            GST: {company.gstNumber}
                        </Text>
                    </Flex>
                )}
            </Flex>

            {/* Socials */}
            <SocialRow company={company} />
        </Flex>
    )
}

// ─── Mobile accordion ─────────────────────────────────────────────────────────

function MobileAccordion({ title, isOpen, onToggle, children }: {
    title: string
    isOpen: boolean
    onToggle: () => void
    children: React.ReactNode
}) {
    return (
        <Box borderBottom="1px solid" borderColor="border.default">
            <Flex
                as="button" w="full" py={4} px={0}
                justifyContent="space-between" alignItems="center"
                onClick={onToggle} cursor="pointer"
                transition="opacity 0.15s"
                _hover={{ opacity: 0.8 }}
                aria-expanded={isOpen}
            >
                <Text
                    fontFamily="heading" fontSize="10px" fontWeight="700"
                    textTransform="uppercase" letterSpacing="widest"
                    opacity={0.85}
                >
                    {title}
                </Text>
                <Box
                    fontSize="sm" opacity={0.6} flexShrink={0}
                    transition="transform 0.25s ease"
                    transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
                >
                    <LuChevronDown />
                </Box>
            </Flex>
            <Box overflow="hidden" maxH={isOpen ? "500px" : "0px"} transition="max-height 0.3s ease">
                <Box pb={5}>{children}</Box>
            </Box>
        </Box>
    )
}

// ─── Section 1 — Top body ─────────────────────────────────────────────────────

interface FooterTopProps {
    company: CompanyRequest
    sections: FooterResponse[]
    openAccordion: string | null
    onToggle: (id: string) => void
}

function FooterTop({ company, sections, openAccordion, onToggle }: FooterTopProps) {
    const sectionColCount = Math.min(sections.length, 5)

    return (
        <Box
            px={{ base: 5, md: 10, xl: 20 }}
            pb={{ base: 1, md: 2, xl: 4 }}
            pt={{ base: 1, md: 2, xl: 4 }}

        >
            {/* ── Desktop xl+ ──────────────────────────────────────── */}
            <Box display={{ base: "none", xl: "block" }}>
                {/* Row 1: Company + static policy/company columns */}
                <Box css={{
                    display: "grid",
                    gridTemplateColumns: "1.6fr 1fr 1fr",
                    gap: "1rem",
                    alignItems: "start",
                }}>
                    <CompanyPanel company={company} />
                    <StaticLinkColumn title="Policies" links={POLICY_LINKS} />
                    <StaticLinkColumn title="Company"  links={COMPANY_LINKS} />
                </Box>

                {/* Row 2: Dynamic API sections */}
                {sections.length > 0 && (
                    <>
                        <Box  bg="border.default" opacity={0.18} my={2} pt={4}/>
                        <Box css={{
                            display: "grid",
                            gridTemplateColumns: `repeat(${sectionColCount}, 1fr)`,
                            gap: "1rem",
                            alignItems: "start",
                        }}>
                            {sections.map(s => <SectionColumn key={s.id} section={s} />)}
                        </Box>
                    </>
                )}
            </Box>

            {/* ── Tablet md → xl ───────────────────────────────────── */}
            <Box display={{ base: "none", md: "block", xl: "none" }}>
                {/* Row 1: Company + static columns */}
                <Box css={{
                    display: "grid",
                    gridTemplateColumns: "1.4fr 1fr 1fr",
                    gap: "3rem",
                    alignItems: "start",
                }}>
                    <CompanyPanel company={company} />
                    <StaticLinkColumn title="Policies" links={POLICY_LINKS} />
                    <StaticLinkColumn title="Company"  links={COMPANY_LINKS} />
                </Box>

                {/* Row 2: Dynamic API sections */}
                {sections.length > 0 && (
                    <>
                        <Box css={{
                            display: "grid",
                            gridTemplateColumns: "repeat(3, 1fr)",
                            gap: "2.5rem",
                            alignItems: "start",
                        }}>
                            {sections.map(s => <SectionColumn key={s.id} section={s} />)}
                        </Box>
                    </>
                )}
            </Box>

            {/* ── Mobile ───────────────────────────────────────────── */}
            <Box display={{ base: "block", md: "none" }}>
                <CompanyPanel company={company} />

                {/* Row 1 mobile: static links as accordions */}
                <Box mt={8} borderTop="1px solid" borderColor="border.default">
                    <MobileAccordion
                        title="Policies"
                        isOpen={openAccordion === "policies"}
                        onToggle={() => onToggle("policies")}
                    >
                        <Flex direction="column" gap={2.5}>
                            {POLICY_LINKS.map(({ label, href }) => (
                                <NavLink key={href} href={href}>{label}</NavLink>
                            ))}
                        </Flex>
                    </MobileAccordion>
                    <MobileAccordion
                        title="Company"
                        isOpen={openAccordion === "company"}
                        onToggle={() => onToggle("company")}
                    >
                        <Flex direction="column" gap={2.5}>
                            {COMPANY_LINKS.map(({ label, href }) => (
                                <NavLink key={href} href={href}>{label}</NavLink>
                            ))}
                        </Flex>
                    </MobileAccordion>
                </Box>

                {/* Row 2 mobile: dynamic API sections as accordions */}
                {sections.length > 0 && (
                    <>
                        <Box h="1px" bg="border.default" opacity={0.18} my={6} />
                        <Box borderTop="1px solid" borderColor="border.default">
                            {sections.map(s => (
                                <MobileAccordion
                                    key={s.id}
                                    title={s.label}
                                    isOpen={openAccordion === String(s.id)}
                                    onToggle={() => onToggle(String(s.id))}
                                >
                                    <NestedLinks items={s.subLayers} />
                                </MobileAccordion>
                            ))}
                        </Box>
                    </>
                )}
            </Box>
        </Box>
    )
}

// ─── Section 2 — Trust badges (payment + assurance) ──────────────────────────

function FooterMiddle() {
    return (
        <Box px={{ base: 5, md: 10, xl: 20 }} pb={{ base: 4 }} mt={4}>
            {/* Thin divider */}
           

            <Flex
                direction={{ base: "column", md: "row" }}
                gap={{ base: 7, md: 10 }}
                alignItems={{ base: "flex-start", md: "flex-start" }}
            >
                {/* Payment methods */}
                {/* <Flex direction="column" gap={3}>
                    <Text
                        fontSize="9px" fontWeight="700" textTransform="uppercase"
                        letterSpacing="widest"  opacity={0.4}
                        fontFamily="heading"
                    >
                        Payment Methods
                    </Text>
                    <Flex gap={2} flexWrap="wrap">
                        {PAYMENT_METHODS.map(method => (
                            <Box
                                key={method}
                                px={3} py={1.5}
                                bg="bg.card"
                                borderRadius="md"
                                border="1px solid" borderColor="border.default"
                            >
                                <Text
                                    fontSize="10px" fontWeight="700"
                                    color="text.secondary"
                                    fontFamily="heading" letterSpacing="wide"
                                >
                                    {method}
                                </Text>
                            </Box>
                        ))}
                    </Flex>
                </Flex> */}

          
              

                {/* Assurance */}
                {/* <Flex direction="column" gap={3}>
                    <Text
                        fontSize="9px" fontWeight="700" textTransform="uppercase"
                        letterSpacing="widest"  opacity={0.4}
                        fontFamily="heading"
                    >
                        Assurance
                    </Text>
                    <Flex gap={2} flexWrap="wrap">
                        {ASSURANCE_ITEMS.map(({ label, Icon }) => (
                            <Flex
                                key={label}
                                alignItems="center" gap={1.5}
                                px={3} py={1.5}
                                bg="bg.card"
                                borderRadius="md"
                                border="1px solid" borderColor="border.default"
                            >
                                <Box fontSize="10px" color="brand.primary" flexShrink={0}>
                                    <Icon />
                                </Box>
                                <Text
                                    fontSize="10px" fontWeight="600"
                                    color="text.secondary"
                                    fontFamily="heading"
                                >
                                    {label}
                                </Text>
                            </Flex>
                        ))}
                    </Flex>
                </Flex> */}
            </Flex>
        </Box>
    )
}

// ─── Section 3 — Copyright bar ────────────────────────────────────────────────

function FooterBottom({ companyName }: { companyName: string }) {
    const year = new Date().getFullYear()
    return (
        <Box bg="bg.brand" borderTop="1px solid" borderColor="brand.primary" color={"text.inverse"}>
            <Box
                px={{ base: 5, md: 10, xl: 20 }}
                py={{ base: 1, md: 2 }}
            >
                <Flex
                    direction={{ base: "column", lg: "row" }}
                    justifyContent="space-between"
                    alignItems="center"
                    gap={{ base: 3, lg: 0 }}
                    textAlign={{ base: "center", lg: "left" }}
                >
                    {/* Left: copyright */}
                    <Text fontSize="xs"  fontFamily="body">
                        &copy; {year} {companyName}. All Rights Reserved.
                    </Text>

                    {/* Center: policy links */}
                    {/* <Flex gap={{ base: 4, md: 6 }} flexWrap="wrap" justifyContent="center">
                        {POLICY_LINKS.map(({ label, href }) => (
                            <Link key={href} href={href}>
                                <Text
                                    as="span"
                                    fontSize="xs"
                                    
                                    opacity={0.65}
                                    fontFamily="body"
                                    cursor="pointer"
                                    transition="opacity 0.2s ease"
                                    _hover={{ opacity: 1 }}
                                    _focusVisible={{
                                        outline: "2px solid",
                                        outlineColor: "text.inverse",
                                        outlineOffset: "2px",
                                        borderRadius: "sm",
                                    }}
                                >
                                    {label}
                                </Text>
                            </Link>
                        ))}
                    </Flex> */}

                    {/* Right: attribution */}
                    <Text fontSize="xs"  fontFamily="body">
                        {/* Designed &amp; Developed  */}
                        Powered by Brightech Software Services Pvt Ltd
                    </Text>
                </Flex>
            </Box>
        </Box>
    )
}

// ─── Error fallback ───────────────────────────────────────────────────────────

function FooterError() {
    return (
        <Box
            as="footer" w="full"
            bg="bg.darkBrand"
            borderTop="1px solid" borderColor="border.default"
            py={8}
        >
            <Flex alignItems="center" justifyContent="center">
                <Text fontSize="sm"  opacity={0.6} fontFamily="body">
                    Footer content unavailable
                </Text>
            </Flex>
        </Box>
    )
}

// ─── Root Footer ──────────────────────────────────────────────────────────────

export default function Footer() {
    const { data: companyRes, isLoading: companyLoading, isError: companyError } = useCompany()
    const { data: sectionsRes, isLoading: sectionsLoading, isError: sectionsError } = useFooterSections()
    const [openAccordion, setOpenAccordion] = useState<string | null>(null)

    if (companyLoading || sectionsLoading) return <FooterSkeleton />
    if (companyError || sectionsError || !companyRes?.data || !sectionsRes?.data) return <FooterError />

    const company  = companyRes.data
    const sections = [...sectionsRes.data].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))

    const toggle = (id: string) => setOpenAccordion(prev => (prev === id ? null : id))

    return (
        <Box as="footer" w="full" bg="bg.subtle" role="contentinfo" color="text.primary" borderTop={"1px solid #ccc"} pt={4}>
            {/* Section 1 — Company info + dynamic link columns */}
            <FooterTop
                company={company}
                sections={sections}
                openAccordion={openAccordion}
                onToggle={toggle}
            />

            {/* Section 2 — Payment methods + assurance badges */}
            {/* <FooterMiddle /> */}

            {/* Section 3 — Copyright bar */}
            <FooterBottom companyName={company.companyName} />
        </Box>
    )
}
