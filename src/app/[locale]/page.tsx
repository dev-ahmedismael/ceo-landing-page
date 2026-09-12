"use client";

import { useAppStore } from "@/providers/StoreProvider";
import Header from "@/components/layout/Header";
import Section from "@/components/layout/Section";
import Carousel from "@/components/layout/Carousel";
import Features from "@/components/layout/Features";
import Vision from "@/components/layout/Vision";
import Goals from "@/components/layout/Goals";
import Plans from "@/components/layout/Plans";
import Products from "@/components/layout/Products";
import BranchesMap from "@/components/layout/BranchesMap";
import Team from "@/components/layout/Team";
import ContactUs from "@/components/layout/ContactUs";
import Subscribers from "@/components/layout/Subscribers";

// export default function Page() {
//   const sections = useAppStore((state) => state.sections);
//
//   // Sort sections by order to guarantee display matches order setting
//   const sortedSections = [...sections].sort((a, b) => a.order - b.order);
//
//   return (
//     <div className="flex flex-col w-full">
//       {sortedSections.map((section) => {
//         // Skip nav/navbar/footer since they exist in the layout
//         if (
//           section.type === "navbar" ||
//           section.type === "nav" ||
//           section.type === "footer"
//         ) {
//           return null;
//         }
//
//         // Render Header component
//         if (section.type === "header") {
//           return <Header key={section.id} />;
//         }
//
//         // Render Section component
//         if (section.type === "section") {
//           return <Section key={section.id} section={section} />;
//         }
//
//         // Render Carousel component
//         if (section.type === "carousel") {
//           return <Carousel key={section.id} section={section} />;
//         }
//
//         // Render Features component
//         if (section.type === "features") {
//           return <Features key={section.id} section={section} />;
//         }
//
//         // Render Vision component
//         if (section.type === "vision") {
//           return <Vision key={section.id} />;
//         }
//
//         // Render Goals component
//         if (section.type === "goals") {
//           return <Goals key={section.id} />;
//         }
//
//         // Render Plans component
//         if (section.type === "plans") {
//           return <Plans key={section.id} />;
//         }
//
//         // Render Branches Map component
//         if (section.type === "branches_map") {
//           return <BranchesMap key={section.id} />;
//         }
//
//         // Render Team component
//         if (section.type === "team") {
//           return <Team key={section.id} />;
//         }
//
//         // Render Contact Us component
//         if (section.type === "contact_us") {
//           return <ContactUs key={section.id} />;
//         }
//
//         // Render Subscribers component
//         if (section.type === "subscribers") {
//           return <Subscribers key={section.id} />;
//         }
//
//         // Render Products component
//         if (section.type === "products") {
//           return <Products key={section.id} section={section} />;
//         }
//
//         // Render other sections as placeholders for now
//         return (
//           <div key={section.id} className="p-8 max-w-4xl mx-auto w-full">
//             <div className="p-6 border rounded-lg shadow-sm bg-card text-card-foreground">
//               <p className="font-semibold text-lg">{section.type_localized || section.type}</p>
//               <p className="text-sm text-muted-foreground">Type: {section.type} | Order: {section.order}</p>
//             </div>
//           </div>
//         );
//       })}
//
//       {sortedSections.filter(
//         (s) => s.type !== "navbar" && s.type !== "nav" && s.type !== "footer"
//       ).length === 0 && (
//         <div className="py-24 text-center text-muted-foreground w-full">
//           No sections to display.
//         </div>
//       )}
//     </div>
//   );
// }

export default function page() {
    return <div className={'min-h-screen flex flex-col justify-center items-center gap-5 text-center'}>
        <img src={'/images/logo.png'} width={40} height={40} className={'rotate-180 w-25 h-auto'}></img>
        <p className={'text-lg'}>            «أعطوا الأجير أجره قبل أن يجف عرقه»</p>
        <p className={"max-w-lg "}>

            أربع شهور من عرق وتعب الموظفين مش رقم بسيط، دي حقوق وبيوت وأسر مستنية رزقها.
            واللي بيبني نجاح شركته بتعب الناس، واجبه يحفظ حقهم قبل أي شيء.
            الفلوس بتتعوض، لكن أكل عيش الناس وحقها ما ينفعش يكون محل للمماطلة.
            وبناءً عليه… تم وقف البرنامج لحين صرف مستحقات العاملين وإعطائهم حقوقهم كاملة.
            لأن حق العامل مش مِنّة من حد… ده أجر مقابل تعب وعرق. ونتعهد بتسليم البرنامج بشكل كامل فور دفع المستحقات كاملة، واذا لم يتم دفع المستحقات سنتخذ خطوات تصعيدية جديدة نرجوا ألا نجبر على اتخاذها       </p>
    </div>
}