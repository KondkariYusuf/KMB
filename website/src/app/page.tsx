import HomeClient from "@/components/HomeClient";
import Navbar from "@/components/Navbar/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HomeClient />
      </main>
    </>
  );
}
