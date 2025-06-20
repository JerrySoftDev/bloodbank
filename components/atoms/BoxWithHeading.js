
import React from "react";
import PropTypes from "prop-types";

const BoxWithHeading = ({ heading, children, className = "" }) => {
    return (
        <section className={` bg-white rounded  p-4 shadow w-full ${className}`}>
            {heading && <h2 className="text-base font-bold text-gray-700 mb-4 -top-3  bg-white px-1 w-fit">{heading}</h2>}
            <div className="">{children}</div>
        </section>
    );
};

BoxWithHeading.propTypes = {
    heading: PropTypes.string.isRequired, // Box title
    children: PropTypes.node, // Content to render inside the box
    className: PropTypes.string, // Optional additional classes
};

export default BoxWithHeading;
