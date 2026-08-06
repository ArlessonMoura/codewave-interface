import LoginForm from "@/components/LoginForm";
// import SendInviteToken from "@/components/SendInviteToken";
// import EditProfileForm from "@/components/EditProfileForm";
// import CreateProfileForm from "@/components/CreateProfileForm";
import useAppTransition from "@/components/hooks/useAppTransition";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useContext } from "react";
import { Outlet, useLocation } from "react-router";
import background from "../assets/img/background.mp4";
import MyContext from "../components/context/MyContext";

function RootLayout() {
  const location = useLocation();
  const { isMainVisible } = useAppTransition()
  const { logged } = useContext(MyContext);



  return (
    <SidebarProvider
      style={{ "--sidebar-width": "40vw" }}
      defaultOpen={location.pathname === "/" && true}
    >        
      <div className="relative flex items-center justify-center h-screen w-full overflow-hidden">
        
        <video
          autoPlay
          loop
          muted
          playsInline
          className="fixed top-0 left-0 min-w-full min-h-full object-cover pointer-events-none"
        >
          <source src={background} type="video/mp4" />
        </video>

        {logged &&        
          <main className={`flex flex-col h-3/4 w-4/5 m-14 transition-all duration-[900ms] ease-in-out ${isMainVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"}`}>
            <Card className="h-full w-full p-0 border-2 border-b-gray-900 bg-fuchsia-900/90 backdrop-blur-md">
              
              <CardHeader className=" font-mono uppercase text-muted-foreground flex flex-row         items-center justify-between bg-black/40 px-4 py-2">
                trilha_neon_v_1.0
                
                <div className="flex items-center gap-3 text-muted-foreground">
                  <ChevronLeft 
                    className="h-5 w-5 hover:text-primary cursor-pointer transition-colors" 
                    onClick={() => window.history.back()} 
                  />
                  <ChevronRight 
                    className="h-5 w-5 hover:text-primary cursor-pointer transition-colors" 
                    onClick={() => window.history.forward()} 
                  />
                </div>
              </CardHeader>

              <Separator className="bg-white/5" />

              <CardContent className="flex-1 overflow-y-auto p-6">
                <Outlet />
              </CardContent>             

            </Card>
          </main>             
        }

        <Sidebar 
        side="right"
        variant="floating"
        collapsible={logged ? "icon" : "offcanvas"}
        style={{ transitionDuration: "900ms" }}
        >
          <SidebarTrigger className="absolute -left-12 h-12 w-12 [&_svg]:size-6 bg-fuchsia-950 border-2 border-fuchsia-500/50 text-fuchsia-500 hover:bg-fuchsia-900 hover:text-fuchsia-300"/>

          <SidebarContent className="flex items-center justify-center p-6">                    
            <LoginForm />
          </SidebarContent>
          <Separator className="bg-white/5" />

        </Sidebar> 

      </div>
    </SidebarProvider>
  );
}

export default RootLayout;


// const { 
  //   logged, 
  //   landing,  
  //   creating,
  //   setLanding,
  //   setCreating,
  //   setEditing
  // } = useContext(MyContext);

  // const navigateSidebar = (updateStateFn, value) => {
  //   setOpen(false);

  //   setTimeout(() => {
  //     setLanding(false);
  //     setCreating(false);
  //     setEditing(false);

  //     updateStateFn(value);

  //     setOpen(true);
  //   }, 950);
  // };


// {logged && <Avatar />}        
// {!logged && (
//   <>
//     {landing && (
//       <LoginForm onNavigate={() => navigateSidebar(setCreating, true)} />
//     )}
    
//     {creating && (
//       <CreateProfileForm onNavigate={() => navigateSidebar(setLanding, true)} />
//     )}
//   </>
// )}