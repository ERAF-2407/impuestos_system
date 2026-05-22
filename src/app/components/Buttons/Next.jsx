import React from 'react'

export default function Next() {
    return (
        <div className="flex justify-end">
            <button
                type="button"
                className="mt-10 justify-end py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
            // onClick={handleNext}
            >
                <p className="flex-1 justify-end">
                    <b>SIGUIENTE</b>
                </p>
            </button>
        </div>
    )
}
