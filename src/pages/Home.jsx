import { Slide } from "@/components/animate-ui/primitives/effects/slide";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";

export default function Home() {
  return (
    <>
      {/* <Zoom delay={600}> */}
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <Zoom delay={200} initialScale={0.3} >
          <div className="aspect-video rounded-xl bg-muted/50" />

        </Zoom>
        <Zoom delay={250}>
          <div className="aspect-video rounded-xl bg-muted/50" />

        </Zoom>
        <Zoom delay={300}>
          <div className="aspect-video rounded-xl bg-muted/50" />

        </Zoom>
      </div>
      {/* </Zoom> */}
      <Zoom delay={350}>
        <div className=" flex-1 h-[60vh] rounded-xl bg-muted/50 " />
      </Zoom>
    </>

  );
}
