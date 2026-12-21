"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Maximize2, X } from "lucide-react";
import "./postcard.css";

export function Postcard() {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const closing = useRef(false);
  const [expanded, setExpanded] = useState(false);

  function signal(action: "open" | "pause") {
    frame.current?.contentWindow?.postMessage("postcard:" + action, location.origin);
  }

  // Animate the same frame between its inline and top-layer rectangles.
  // Reparenting an iframe would reset the room, terminal and hunt progress.
  function move(opening: boolean) {
    const panel = dialog.current!;
    const from = trigger.current!.getBoundingClientRect();
    const to = panel.getBoundingClientRect();
    const x = from.left - to.left + (from.width - to.width) / 2;
    const y = from.top - to.top + (from.height - to.height) / 2;
    return panel.animate([
      {transform: "translate(" + x + "px," + y + "px) scale(" + from.width/to.width + "," + from.height/to.height + ")"},
      {transform: "none"}
    ], {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : opening ? 470 : 300,
      easing: opening ? "cubic-bezier(.2,.8,.2,1)" : "ease-in-out",
      direction: opening ? "normal" : "reverse"
    });
  }

  function open() {
    const panel = dialog.current!;
    if (panel.open) return;
    panel.inert = false;
    frame.current?.contentDocument?.documentElement.removeAttribute("data-preview");
    panel.style.removeProperty("transform");
    panel.showModal();
    setExpanded(true);
    move(true);
    signal("open");
  }

  function close() {
    const panel = dialog.current!;
    if (!panel.open || closing.current) return;
    closing.current = true;
    signal("pause");
    panel.classList.add("leaving");
    move(false).onfinish = () => {
      frame.current?.contentDocument?.documentElement.setAttribute("data-preview", "");
      panel.close();
      panel.inert = true;
      panel.classList.remove("leaving");
      closing.current = false;
      setExpanded(false);
      trigger.current?.focus({preventScroll:true});
    };
  }

  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data === "postcard:close") close();
    }
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
    };
  }, []);

  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX-box.left)/box.width;
    const y = (e.clientY-box.top)/box.height;
    const style = dialog.current!.style;
    style.setProperty("--shine-x", x*100+"%");
    style.setProperty("--shine-y", y*100+"%");
    style.transform = "perspective(1000px) translateY(-6px) rotateX("+(0.5-y)*15+"deg) rotateY("+(x-0.5)*19+"deg)";
  }

  return <div className="postcard">
    <div className="postcard-slot">
      <button ref={trigger} type="button" aria-label="Explore my interactive profile card"
        aria-haspopup="dialog" aria-expanded={expanded} onClick={open}
        onPointerMove={tilt} onPointerLeave={()=>dialog.current?.style.removeProperty("transform")}/>
      <dialog ref={dialog} inert={!expanded} aria-label="Sudhanshu’s interactive workspace"
        onCancel={e=>{e.preventDefault();close()}}
        onClick={e=>{if(e.target===e.currentTarget) close()}}>
        <button type="button" className="card-close" aria-label="Close workspace" onClick={close}><X size={20}/></button>
        <iframe ref={frame} title="Interactive workspace" src="/profile-card.html"
          onLoad={()=>{if(dialog.current?.open) signal("open")}}/>
      </dialog>
    </div>
    <button type="button" className="card-caption" onClick={open}><Maximize2 size={15}/> Explore my workspace</button>
  </div>;
}
