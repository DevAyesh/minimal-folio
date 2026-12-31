import { linkProps } from "@/lib/links";
import { cv, email, github, linkedin } from "@/data/profile";
import { Copy } from "./Tools";
export function Social() {
  return (
    <div className="links">
      <a {...linkProps(github)}>github</a>
      <a {...linkProps(linkedin)}>linkedin</a>
      <a href={"mailto:" + email}>email</a>
      {cv && (
        <a download href={cv}>
          résumé
        </a>
      )}
    </div>
  );
}
export function Contact() {
  return (
    <div id="contact">
      <p>Get in touch</p>
      <a href={"mailto:" + email}>{email}</a> <Copy />
      <Social />
    </div>
  );
}
