import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";
import { StoreBanner } from "../type/Home";
import { BANNER_API_URL } from "../constant/Home";

const Home = {
  getActiveBanners: () =>
    ApiRequest<StoreBanner[]>(() => UserAxios.get(BANNER_API_URL)),
};

export default Home;
