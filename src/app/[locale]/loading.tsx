"use client";

import { Bars } from "react-loader-spinner";

export default function Loading() {
    return <div className="flex justify-center items-center h-screen w-full text-primary">
        <Bars
            height="80"
            width="80"
            color="currentColor"
            ariaLabel="bars-loading"
            wrapperStyle={{
                justifyContent: "center",
                alignItems: "center"
            }}
            visible={true}
        />
    </div>;
}