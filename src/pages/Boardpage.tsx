import { useEffect, useState } from "react";
import Header from "./Components/Header";
import Banner from "./Components/Banner";
import Listpost from "./Components/Listpost";
import { getIdeas, type APIs } from "../api/API";

function Boardpage() {
  const [ideas, setIdeas] = useState<APIs[]>([]);

  useEffect(() => {
    getIdeas({ page: 1, size: 10, sort: "-published_at" })
      .then((res) => setIdeas(res.data))
      .catch((err) => console.error(err));
  }, []);

  const bannerImage =
    ideas[0]?.medium_image?.[0]?.url ||
    ideas[0]?.small_image?.[0]?.url ||
    "";

  return (
    <section>
      <Header />
      <Banner imageUrl={bannerImage} />
      <Listpost />
    </section>
  );
}

export default Boardpage;
