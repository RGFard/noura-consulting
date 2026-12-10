import React from "react";
import { Link } from "gatsby";

// Navigation buttons render as real links (<a href>) so search engines can
// follow them; they are styled to look exactly like the old <button>s.
// Form submit and "reload" stay real buttons.
const Button = ({ caption, url, wide, specifiedClass, submit, state }) => {
    let className = wide === true ? "btn__specs btn__wide" : "btn__specs";
    className = className + " " + specifiedClass;

    let button;
    if (submit === "submit") {
        button = <button type="submit" disabled={state.submitting} className={className}>{caption}</button>;
    } else if (url === "reload") {
        button = <button type="button" className={className} onClick={() => window.location.reload()}>{caption}</button>;
    } else {
        const to = (url === null || url === undefined || url === "") ? "/under-construction" : url;
        button = <Link to={to} className={className}>{caption}</Link>;
    }

    return (
        <div>
            {button}
        </div>
    );
};

export default Button;
