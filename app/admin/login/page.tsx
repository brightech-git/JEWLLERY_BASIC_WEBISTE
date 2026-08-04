"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Box, VStack, HStack, Button, Text, Heading } from "@chakra-ui/react";
import {
  ShieldCheck, LayoutDashboard, Package, Users, CheckCircle2,
} from "lucide-react";
import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { setCredentials } from "@/frontend/admin/store/slices/authSlice";
import { RootState } from "@/frontend/admin/store/store";
import { loginUser } from "@/frontend/admin/service/authService";
import { setAdminTokenCookie } from "@/frontend/admin/utils/adminTokenCookie";

// ─── Types ────────────────────────────────────────────────────────────────────
type FieldErrors = { name?: string; password?: string };

function validate(name: string, password: string): FieldErrors {
  const e: FieldErrors = {};
  if (!name.trim())  e.name     = "Username is required";
  if (!password)     e.password = "Password is required";
  return e;
}

// ─── Feature highlight data ───────────────────────────────────────────────────
const FEATURES = [
  { icon: <LayoutDashboard size={16} />, label: "Real-time order & sales dashboard" },
  { icon: <Package          size={16} />, label: "Full product & banner management" },
  { icon: <Users            size={16} />, label: "Role-based team permissions" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const router        = useRouter();
  const dispatch      = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  const [name,         setName]         = useState("");
  const [password,     setPassword]     = useState("");
  const [showPwd,      setShowPwd]      = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [errors,       setErrors]       = useState<FieldErrors>({});
  const [apiError,     setApiError]     = useState("");
  const [shake,        setShake]        = useState(false);
  const [cardVisible,  setCardVisible]  = useState(false);

  const nameRef     = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // mount animation
  useEffect(() => { const t = setTimeout(() => setCardVisible(true), 60); return () => clearTimeout(t); }, []);

  // already authenticated
  useEffect(() => { if (isAuthenticated) router.replace("/admin/dashboard"); }, [isAuthenticated, router]);

  const triggerShake = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 550);
  }, []);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setApiError("");

    const fieldErrors = validate(name, password);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      triggerShake();
      if (fieldErrors.name)     nameRef.current?.focus();
      else if (fieldErrors.password) passwordRef.current?.focus();
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const { user, token, path } = await loginUser(name, password);
      dispatch(setCredentials({ user, token, allowedMenuIds: path }));
      setAdminTokenCookie();
      router.replace("/admin/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid credentials. Please try again.";
      setApiError(msg);
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  // clear field error on change
  const onNameChange = (_: unknown, val: string) => {
    setName(val);
    if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
  };
  const onPasswordChange = (_: unknown, val: string) => {
    setPassword(val);
    if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
  };

  return (
    <Box
      minH="100vh"
      bg="#07060f"
      display="flex"
      overflow="hidden"
      position="relative"
    >
      {/* ── Keyframes ──────────────────────────────────────────────────────── */}
      <style>{`
        @keyframes blob1 {
          0%,100% { transform: translate(0px, 0px) scale(1); }
          33%      { transform: translate(60px,-50px) scale(1.12); }
          66%      { transform: translate(-40px, 30px) scale(0.92); }
        }
        @keyframes blob2 {
          0%,100% { transform: translate(0px, 0px) scale(1.05); }
          50%      { transform: translate(-60px, 50px) scale(0.9); }
        }
        @keyframes blob3 {
          0%,100% { transform: translate(0px, 0px); }
          40%      { transform: translate(30px,-40px); }
          80%      { transform: translate(-30px, 20px); }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(36px) scale(0.97); }
          to   { opacity:1; transform:translateY(0)    scale(1);    }
        }
        @keyframes fadeIn {
          from { opacity:0; } to { opacity:1; }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          15%,45%,75% { transform: translateX(-7px); }
          30%,60%,90% { transform: translateX( 7px); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes dotPulse {
          0%,80%,100% { transform: scale(0.6); opacity: 0.4; }
          40%          { transform: scale(1);   opacity: 1; }
        }
        @keyframes gridMove {
          from { background-position: 0 0; }
          to   { background-position: 40px 40px; }
        }
      `}</style>

      {/* ── Ambient blobs ──────────────────────────────────────────────────── */}
      <div style={{
        position:"absolute", width:700, height:700, borderRadius:"50%",
        background:"radial-gradient(circle at center, rgba(139,92,246,0.38), transparent 70%)",
        top:-250, left:-180, animation:"blob1 9s ease-in-out infinite", pointerEvents:"none", zIndex:0,
      }}/>
      <div style={{
        position:"absolute", width:550, height:550, borderRadius:"50%",
        background:"radial-gradient(circle at center, rgba(99,102,241,0.3), transparent 70%)",
        bottom:-200, right:100, animation:"blob2 11s ease-in-out infinite", pointerEvents:"none", zIndex:0,
      }}/>
      <div style={{
        position:"absolute", width:380, height:380, borderRadius:"50%",
        background:"radial-gradient(circle at center, rgba(168,85,247,0.22), transparent 70%)",
        top:"38%", left:"35%", animation:"blob3 14s ease-in-out infinite", pointerEvents:"none", zIndex:0,
      }}/>

      {/* Moving grid overlay */}
      <div style={{
        position:"absolute", inset:0, zIndex:0, pointerEvents:"none",
        backgroundImage:"linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
        backgroundSize:"40px 40px",
        animation:"gridMove 8s linear infinite",
      }}/>

      {/* ── LEFT branding panel ────────────────────────────────────────────── */}
      <Box
        display={{ base:"none", lg:"flex" }}
        flex={1}
        flexDirection="column"
        justifyContent="center"
        p={14}
        position="relative"
        zIndex={1}
        style={{ animation: cardVisible ? "fadeIn 0.9s ease both" : "none" }}
      >
        {/* Brand mark */}
        <Box mb={8}>
          <Box
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            w={16} h={16}
            borderRadius="2xl"
            style={{ background:"linear-gradient(135deg,#7c3aed,#6366f1)" }}
            boxShadow="0 8px 32px rgba(124,58,237,0.5)"
            mb={6}
          >
            <ShieldCheck size={32} color="#fff" />
          </Box>

          <Heading
            as="h1"
            fontSize={{ lg:"3xl", xl:"4xl" }}
            fontWeight={800}
            color="white"
            lineHeight={1.15}
            mb={3}
            letterSpacing="-0.03em"
          >
            ECOM Admin<br />
            <Text as="span" style={{ backgroundImage:"linear-gradient(90deg,#a78bfa,#818cf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              Command Centre
            </Text>
          </Heading>

          <Text fontSize="md" color="rgba(255,255,255,0.5)" maxW="340px" lineHeight={1.7}>
            The all-in-one back-office for your e-commerce operations — from live orders to role access.
          </Text>
        </Box>

        {/* Feature list */}
        <VStack align="stretch" gap={4} mb={10}>
          {FEATURES.map(f => (
            <HStack key={f.label} gap={3}>
              <Box
                w={8} h={8}
                borderRadius="lg"
                bg="rgba(139,92,246,0.18)"
                display="flex" alignItems="center" justifyContent="center"
                color="rgba(167,139,250,0.9)"
                flexShrink={0}
              >
                {f.icon}
              </Box>
              <Text fontSize="sm" color="rgba(255,255,255,0.65)" fontWeight={500}>
                {f.label}
              </Text>
            </HStack>
          ))}
        </VStack>

        {/* Decorative rings */}
        <Box position="absolute" bottom={-80} left={-80} pointerEvents="none" opacity={0.12}>
          {[260, 180, 100].map(s => (
            <Box key={s}
              position="absolute"
              w={`${s}px`} h={`${s}px`}
              border="1px solid rgba(167,139,250,0.8)"
              borderRadius="50%"
              top={`${(260-s)/2}px`} left={`${(260-s)/2}px`}
            />
          ))}
        </Box>

        {/* Verified badge */}
        <HStack
          gap={2}
          display="inline-flex"
          bg="rgba(139,92,246,0.12)"
          border="1px solid rgba(139,92,246,0.25)"
          borderRadius="full"
          px={4} py={2}
          w="fit-content"
        >
          <CheckCircle2 size={14} color="#a78bfa" />
          <Text fontSize="xs" color="rgba(167,139,250,0.85)" fontWeight={600} letterSpacing="0.04em">
            SECURE · ENCRYPTED · VERIFIED
          </Text>
        </HStack>
      </Box>

      {/* ── RIGHT form panel ───────────────────────────────────────────────── */}
      <Box
        w={{ base:"full", lg:"480px" }}
        display="flex"
        alignItems="center"
        justifyContent="center"
        p={{ base:5, md:8, lg:10 }}
        position="relative"
        zIndex={1}
      >
        {/* Glass backdrop (visible on mobile/tablet only) */}
        <Box
          display={{ base:"block", lg:"none" }}
          position="absolute" inset={0}
          bg="rgba(7,6,15,0.6)"
          backdropFilter="blur(12px)"
        />

        {/* Form card */}
        <Box
          w="full"
          maxW={{ base:"420px", lg:"full" }}
          bg="white"
          borderRadius="2xl"
          overflow="hidden"
          boxShadow="0 24px 80px rgba(0,0,0,0.5)"
          position="relative"
          zIndex={1}
          style={{
            animation: cardVisible ? "slideUp 0.55s cubic-bezier(0.22,1,0.36,1) both" : "none",
          }}
        >
          {/* Top gradient accent */}
          <Box
            h="4px"
            style={{ background:"linear-gradient(90deg,#7c3aed,#6366f1,#0891b2)" }}
          />

          <Box p={{ base:7, md:10 }}>
            <VStack gap={7} align="stretch">

              {/* Header */}
              <VStack gap={1} align="start">
                <HStack gap={2} mb={1}>
                  <Box
                    w={8} h={8}
                    borderRadius="lg"
                    style={{ background:"linear-gradient(135deg,#7c3aed,#6366f1)" }}
                    display="flex" alignItems="center" justifyContent="center"
                  >
                    <ShieldCheck size={16} color="#fff" />
                  </Box>
                  <Text fontSize="xs" fontWeight={700} color="#7c3aed" letterSpacing="0.08em" textTransform="uppercase">
                    Admin Access
                  </Text>
                </HStack>
                <Heading as="h2" fontSize="2xl" fontWeight={800} color="#0f0e1a" letterSpacing="-0.02em">
                  Welcome back
                </Heading>
                <Text fontSize="sm" color="#64748b">
                  Enter your credentials to continue
                </Text>
              </VStack>

              {/* API error */}
              {apiError && (
                <Box
                  bg="#fff5f5" border="1px solid #fed7d7"
                  borderRadius="xl" px={4} py={3}
                  display="flex" alignItems="flex-start" gap={2}
                >
                  <Box mt="1px" flexShrink={0} color="#e53e3e">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                  </Box>
                  <Text fontSize="sm" color="#c53030" fontWeight={500}>{apiError}</Text>
                </Box>
              )}

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                style={{ animation: shake ? "shake 0.5s ease both" : "none" }}
                noValidate
              >
                <VStack gap={5} align="stretch">

                  {/* ── Username ── */}
                  <VStack gap={1.5} align="stretch">
                    <Text fontSize="sm" fontWeight={600} color="#1e1b4b">
                      Username
                    </Text>
                    <Box
                      borderRadius="lg"
                      boxShadow={errors.name
                        ? "0 0 0 2.5px #fc8181"
                        : "0 0 0 0px transparent"}
                      transition="box-shadow 0.18s"
                    >
                      <CapitalizedInput
                        value={name}
                        field="name"
                        onChange={onNameChange}
                        placeholder="Enter your username"
                        type="text"
                        icon
                        iconElement="User"
                        size="md"
                        rounded="lg"
                        autoFocus
                        inputRef={nameRef}
                      />
                    </Box>
                    {errors.name && (
                      <HStack gap={1} style={{ animation:"fadeIn 0.2s ease" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#e53e3e">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                        </svg>
                        <Text fontSize="xs" color="#e53e3e" fontWeight={500}>{errors.name}</Text>
                      </HStack>
                    )}
                  </VStack>

                  {/* ── Password ── */}
                  <VStack gap={1.5} align="stretch">
                    <Text fontSize="sm" fontWeight={600} color="#1e1b4b">
                      Password
                    </Text>
                    <Box position="relative">
                      <Box
                        borderRadius="lg"
                        boxShadow={errors.password
                          ? "0 0 0 2.5px #fc8181"
                          : "0 0 0 0px transparent"}
                        transition="box-shadow 0.18s"
                      >
                        <CapitalizedInput
                          value={password}
                          field="password"
                          onChange={onPasswordChange}
                          placeholder="Enter your password"
                          type={showPwd ? "text" : "password"}
                          icon
                          iconElement="Password"
                          size="md"
                          rounded="lg"
                          inputRef={passwordRef}
                        />
                      </Box>
                      {/* Show/hide toggle */}
                      <button
                        type="button"
                        onClick={() => setShowPwd(v => !v)}
                        aria-label={showPwd ? "Hide password" : "Show password"}
                        style={{
                          position:"absolute", right:"10px", top:"50%",
                          transform:"translateY(-50%)",
                          background:"none", border:"none", cursor:"pointer",
                          display:"flex", alignItems:"center",
                          color:"#94a3b8", zIndex:2, padding:"4px",
                          borderRadius:"6px",
                          transition:"color 0.15s",
                        }}
                        onMouseEnter={e => (e.currentTarget.style.color="#475569")}
                        onMouseLeave={e => (e.currentTarget.style.color="#94a3b8")}
                      >
                        {showPwd ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                            <line x1="1" y1="1" x2="23" y2="23"/>
                          </svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        )}
                      </button>
                    </Box>
                    {errors.password && (
                      <HStack gap={1} style={{ animation:"fadeIn 0.2s ease" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#e53e3e">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                        </svg>
                        <Text fontSize="xs" color="#e53e3e" fontWeight={500}>{errors.password}</Text>
                      </HStack>
                    )}
                  </VStack>

                  {/* ── Sign In ── */}
                  <Button
                    type="submit"
                    w="full"
                    h="46px"
                    mt={1}
                    fontWeight={700}
                    fontSize="sm"
                    borderRadius="xl"
                    loading={loading}
                    loadingText="Signing in…"
                    disabled={loading}
                    style={{
                      background: loading
                        ? "linear-gradient(135deg,#7c3aed,#6366f1)"
                        : "linear-gradient(135deg,#7c3aed,#6366f1)",
                      color:"white",
                      boxShadow: loading ? "none" : "0 4px 20px rgba(124,58,237,0.4)",
                      transition:"all 0.2s",
                      letterSpacing:"0.01em",
                    }}
                    _hover={{
                      transform:"translateY(-2px)",
                      boxShadow:"0 8px 28px rgba(124,58,237,0.5)",
                    }}
                    _active={{ transform:"translateY(0)", boxShadow:"0 2px 10px rgba(124,58,237,0.3)" }}
                  >
                    Sign In
                  </Button>

                </VStack>
              </form>

              {/* Footer */}
              <HStack gap={2} justifyContent="center" pt={1}>
                <Box color="#94a3b8">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </Box>
                <Text fontSize="xs" color="#94a3b8">
                  Authorised personnel only · Secured with TLS
                </Text>
              </HStack>

            </VStack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
