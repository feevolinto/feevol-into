import { LeaveComment } from "@/components/landing/footer/LeaveComment";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="mt-10 flex flex-col gap-x-10 gap-y-12 px-4 pb-12 sm:mt-20 sm:px-10 md:flex-row md:justify-between lg:px-16">
      <div>
        <p className="enter-view text-[2rem] leading-tight font-bold tracking-tight text-balance sm:text-[2.75rem] xl:text-[3.5rem]">
          {site.motto}
        </p>
        <p className="mt-6 text-lg text-mute md:mt-18">{site.signOff}</p>
      </div>
      <div className="order-first flex w-max shrink-0 flex-col md:order-0 md:-mt-7">
        <span className="mb-4 -rotate-6 font-hand text-[2.75rem] leading-none md:-ml-16">
          come say hi!
        </span>
        <LeaveComment />
      </div>
    </footer>
  );
}
