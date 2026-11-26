import { Experience } from "@/components/site/experience";

/* the greeting knows the hour — this three-liner runs the instant
   the parser meets it, BEFORE any of the cinema below is parsed
   or painted, and stamps data-greeting on <html>. the reel's
   first page then picks the right word in pure CSS (see .greet in
   globals.css): no hydration wait, no flash of the wrong greeting,
   no javascript past the very first breath of the document */
const GREETING_SNIPPET = `(function(){try{var h=new Date().getHours();document.documentElement.setAttribute('data-greeting',h<5?'night':h<12?'morning':h<16?'noon':h<19?'afternoon':'night')}catch(e){}})()`;

/* the cinema plays on every single load — no cookie, no memory of
   yesterday's screening; a reload always gets the full reel again.
   «?skip» is the one side door: a static export can't read the
   query on the server, so the skip chip's hop is honored at
   hydration inside Experience — the pre-hydration click simply
   navigates to ?skip on the same static page */
export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GREETING_SNIPPET }} />
      <Experience />
    </>
  );
}
