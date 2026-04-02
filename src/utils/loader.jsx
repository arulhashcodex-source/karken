// import React from "react";

// export default function Preloader3D() {
//   return (
//     <div className="flex h-[500px] flex-col items-center justify-center">
//       {/* Spinner */}
//       <div className="spinner-3d relative h-[100px] w-[100px]">
//         {Array.from({ length: 6 }).map((_, i) => (
//           <div key={i} className={`spinner-face face-${i + 1}`} />
//         ))}
//       </div>

//       {/* Text */}
//       <p className="mt-5 text-center text-2xl font-medium gradient-text">
//         On your way...
//       </p>
//     </div>
//   );
// }

import React, { useState, useEffect } from "react";

export default function Preloader3D() {

    useEffect(() => {
        // scroll disable
        document.body.style.overflow = "hidden";

        return () => {
            // loader remove aagumbodhu scroll enable
            document.body.style.overflow = "auto";
        };
    }, []);
    return (
        <div className="flex h-[100vh] flex-col items-center justify-center w-full">
            {/* Spinner */}
            <div className="spinner-3d relative h-[50px] w-[50px]">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`spinner-face face-${i + 1}`} />
                ))}
            </div>

            {/* <p className="mt-5 text-center text-2xl font-medium gradient-text">
                On your way...
            </p> */}
        </div>
    );
}

