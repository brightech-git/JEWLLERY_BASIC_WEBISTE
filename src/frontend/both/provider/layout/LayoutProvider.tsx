"use client";

import Header from "@/frontend/user/pages/header/content/Header";
import Footer from "@/frontend/user/pages/footer/content/Footer";
import { Box } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/store";
import { setPincode } from "../../store/location/LocationSlice";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import HeaderService from "@/frontend/user/pages/header/service/Header";
import { NAV_QUERY_KEY } from "@/frontend/user/pages/header/constant/Header";
import { useBreakpointValue } from "@chakra-ui/react";
import { BottomNavigation } from "@/frontend/both/components/navigation";
import { useCompany } from "../../company/hook/useCompany";
import { resolveImage } from "@/frontend/user/utils/image/ResolveImage";

const IMMERSIVE_ROUTES = ["/maintenance"];

const MainLayout = ({ children }: { children: React.ReactNode }) => {

    const router = useRouter();
    const dispatch = useDispatch();
    const pathname = usePathname();

    const { data: company } = useCompany();

    const logo = company?.data?.companyLogoPath || undefined;
    const companyName = company?.data?.companyName;

    useBreakpointValue({ base: true, lg: false });

    const isImmersive = IMMERSIVE_ROUTES.includes(pathname);

    // Kick off the nav fetch here — runs before NavMegaMenu mounts, so the
    // response is already in-flight (or cached) by the time the menu needs it.
    const queryClient = useQueryClient();
    queryClient.prefetchQuery({
        queryKey: NAV_QUERY_KEY,
        queryFn: HeaderService.getNavItems,
        staleTime: Infinity,
    });

    const totalItemsInWishlist = useSelector((state: RootState) => state?.wishlist?.items?.length||0);

    const deliveryPincode = useSelector((state: RootState) => state.location.pincode);

    const handleWishlistClick = () => {
        router.push('/wishlist');
    };

    if (isImmersive) {
        return <>{children}</>;
    }

    return (
        <>
            <Header
                logo={resolveImage(logo) || companyName}
                onWishlistClick={handleWishlistClick}
                wishlistCount={totalItemsInWishlist}
                pincode={{
                    pincode: deliveryPincode,
                    onPincodeChange: (p: string) => dispatch(setPincode(p)),
                }}
            />
                <Box margin={'5px 0px'} minH={'100vh'} pb={{ base: "72px", lg: 0 }}>
                    {children}
                </Box>
            <Footer />
            <BottomNavigation />
        </>
    );
};

export default MainLayout;
