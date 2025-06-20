module.exports = {
    content: [
        './pages/**/*.{js,jsx}', // For all files in the pages directory
        './components/**/*.{js,jsx}', // For components
    ],
    theme: {
        extend: {
            placeholder: {
                sm: "text-[10px]",
                base: "text-base",
                lg: "text-lg",
                xl: "text-xl",
            },
            fontFamily: {
                sans: ["Open Sans", "sans-serif"], // Use 'sans' as a shorthand
            },
        },
    },
    plugins: [],
};
