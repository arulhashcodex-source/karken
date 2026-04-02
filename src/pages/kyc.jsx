import { useState, useEffect } from "react";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import { Card } from "@/components/ui/card"
import { Input, FormItem, Section, Info } from "@/components/ui/input"
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Image } from 'lucide-react';
import { Button } from "@base-ui-components/react";
import { Spinner } from "@/components/ui/spinner";
import Loader from "../utils/loader.jsx";



export default function BioDataForm() {
    const [kycVerify, setKycVerify] = useState(true);
    const [errors, setErrors] = useState({});
    const [accepted, setAccepted] = useState(false);
    const [checkboxError, setCheckboxError] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState(null)
    const [frontFile, setFrontFile] = useState(null)
    const [backFile, setBackFile] = useState(null)
    const [imgFile, setImgFile] = useState(null)
    const isNationalId = selectedDoc === "national_id"
    const isPassportId = selectedDoc === "passport_id"
    const isGreenBookId = selectedDoc === "green_book"
    // const previewUrl = file ? URL.createObjectURL(file) : null;
    const [frontPreview, setFrontPreview] = useState(null)
    const [backPreview, setBackPreview] = useState(null)
    const [imgPreview, setImgPreview] = useState(null)
    const [greenBKpreview, setGreenBKpreview] = useState(null)
    const [greenBKFile, setGreenBKFile] = useState(null)
    const [loader, setLoader] = useState(false)
    const [isLoading, setIsLoading] = useState(true);


    const validateForm = () => {
        let newErrors = {};

        if (!formData.firstName?.trim()) {
            newErrors.firstName = "First name is required";
        }

        if (!formData.lastName?.trim()) {
            newErrors.lastName = "Last name is required";
        }

        if (!formData.gender) {
            newErrors.gender = "Gender is required";
        }
        if (!formData.nationality) {
            newErrors.nationality = "your nationality is required";
        }

        if (!formData.dob) {
            newErrors.dob = "Date of birth is required";
        }

        if (!formData.phone) {
            newErrors.phone = "Phone number is required";
        }

        if (!formData.address.building?.trim()) {
            newErrors.building = "Building number is required";
        }
        if (!formData.address.street?.trim()) {
            newErrors.street = "Street name is required";
        }
        if (!formData.address.city?.trim()) {
            newErrors.city = "City is required";
        }
        if (!formData.address.state?.trim()) {
            newErrors.state = "State is required";
        }
        if (!formData.address.country?.trim()) {
            newErrors.country = "Country is required";
        }
        if (!formData.address.landmark?.trim()) {
            newErrors.landmark = "Landmark is required";
        }
        if (!formData.identification.idtype?.trim()) {
            newErrors.idtype = "ID type is required";
        }
        if (!formData.identification.idNumber) {
            newErrors.idNumber = "ID number is required";
        }
        if (!formData.identification.expiryDate) {
            newErrors.expiryDate = "Expiry date is required";
        }

        // DOCUMENT VALIDATION
        if (!selectedDoc) {
            newErrors.document = "Please select a document type";
        } else {
            // Passport / Green Book
            if (selectedDoc !== "national_id") {
                if (!frontFile) {
                    newErrors.documentUpload = "Document upload is required";
                }
            }

            // National ID
            if (selectedDoc === "national_id") {
                if (!frontFile) {
                    newErrors.frontFile = "Front side is required";
                }
                if (!backFile) {
                    newErrors.backFile = "Back side is required";
                }
            }
        }


        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const updateAddress = (key, value) => {
        setFormData({
            ...formData,
            address: {
                ...formData.address,
                [key]: value,
            },
        });
    };

    const formatDate = (d) =>
        d ? new Date(d).toLocaleDateString("en-GB") : "-";



    const [formData, setFormData] = useState({
        firstName: "",
        middleName: "",
        lastName: "",
        gender: "",
        dob: "",
        nationality: "",
        placeOfBirth: "",
        phone: "",

        address: {
            building: "",
            street: "",
            city: "",
            state: "",
            country: "",
            landmark: "",
        },

        identification: {
            idtype: "",
            idNumber: "",
            expiryDate: "",
        },
    })

    const handleSubmit = () => {
        if (!validateForm()) {
            toast.warning("Form incomplete", {
                description: "Please fill all required fields.",
            });
            return;
        }
        if (!accepted) {
            setCheckboxError(true);

            toast.error("Confirmation required", {
                description:
                    "Please confirm that all the personal information entered is correct.",
            });
            setTimeout(() => setCheckboxError(false), 600);

            return;
        }
        setLoader(true)

        // ✅ frontend-only delay
        setTimeout(() => {
            setLoader(false)
            setKycVerify(false)
        }, 1500)




    };

    const handleFrontFile = (file) => {
        if (frontPreview) URL.revokeObjectURL(frontPreview)
        const url = URL.createObjectURL(file)
        setFrontPreview(url)
        setFrontFile(file)
    }

    const handleBackFile = (file) => {
        if (backPreview) URL.revokeObjectURL(backPreview)
        const url = URL.createObjectURL(file)
        setBackPreview(url)
        setBackFile(file)
    }

    const handleRest = (file) => {
        if (imgPreview) URL.revokeObjectURL(imgPreview)
        const url = URL.createObjectURL(file)
        setImgPreview(url)
        setImgFile(file)
    }

    const handleRest2 = (file) => {
        if (greenBKpreview) URL.revokeObjectURL(greenBKpreview)
        const url = URL.createObjectURL(file)
        setGreenBKpreview(url)
        setGreenBKFile(file)
    }

    useEffect(() => {
        return () => {
            if (frontFile) URL.revokeObjectURL(frontFile);
            if (backFile) URL.revokeObjectURL(backFile);
        };
    }, [frontFile, backFile]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1500); // 1.5s loader

        return () => clearTimeout(timer);
    }, []);

    return (
        <>

            <div className="relative  p-6">
                {isLoading && (
                    <div className="fixed h-screen inset-0 z-50 flex items-center justify-center
                                      bg-background/60 backdrop-blur-md
                                      pointer-events-none  animate-in fade-in duration-300 ">
                        <Loader />
                    </div>
                )}

                {kycVerify ? (


                    <Zoom>
                        <div className="mb-6">
                            <TypingText text="KYC-Information" className="text-3xl font-bold " />
                            <p className="text-sm text-muted-foreground">
                                Enter personal information required for identification
                            </p>
                        </div>
                        {/* Names */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormItem label="First Name" required>
                                <Input
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, firstName: e.target.value })
                                    }
                                    className={errors.firstName ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.firstName && (

                                    <TypingText text={errors.firstName} className="text-xs text-red-500 mt-1 italic" />
                                )}

                            </FormItem>

                            <FormItem label="Middle Name">
                                <Input


                                />
                            </FormItem>

                            <FormItem label="Last Name" required>
                                <Input

                                    value={formData.lastName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, lastName: e.target.value })
                                    }
                                    className={errors.lastName ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.lastName && (

                                    <TypingText text={errors.lastName} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>
                        </div>

                        {/* Gender / DOB / Nationality */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <FormItem label="Gender" required>
                                <Select
                                    value={formData.gender}
                                    onValueChange={(val) =>
                                        setFormData({ ...formData, gender: val })
                                    }

                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select gender"

                                            className={errors.gender ? "border-red-500 focus:ring-red-500" : ""}

                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="male">Male</SelectItem>
                                        <SelectItem value="female">Female</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.gender && (
                                    <TypingText text={errors.gender} className="text-xs text-red-500 mt-1 italic" />
                                )}
                            </FormItem>

                            <FormItem label="Date of Birth" required>
                                <Input type="date"
                                    value={formData.dob}
                                    onChange={(e) =>
                                        setFormData({ ...formData, dob: e.target.value })
                                    }
                                    className={errors.dob ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.dob && (
                                    <TypingText text={errors.dob} className="text-xs text-red-500 mt-1 italic" />

                                )}

                            </FormItem>

                            <FormItem label="Nationality" required>
                                <Input
                                    value={formData.nationality}
                                    onChange={(e) =>
                                        setFormData({ ...formData, nationality: e.target.value })
                                    }
                                    className={errors.nationality ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.nationality && (
                                    <TypingText text={errors.nationality} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>
                        </div>

                        {/* Birth / Phone */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <FormItem label="Place of Birth" >
                                <Input />
                            </FormItem>

                            <FormItem label="Phone Number" required>
                                <Input type="tel"
                                    value={formData.phone}
                                    onChange={(e) =>
                                        setFormData({ ...formData, phone: e.target.value })
                                    }
                                    className={errors.phone ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.phone && (
                                    <TypingText text={errors.phone} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>
                        </div>

                        {/* Address */}
                        <div className="mt-8 mb-4">


                            <TypingText text="Address" className="text-3xl font-bold " />
                        </div>
                        {/* <h3 className="mt-8 mb-4 font-semibold">Address</h3> */}

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormItem label="Building No" required>
                                <Input
                                    value={formData.address.building}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData, address: {
                                                ...formData.address,
                                                building: e.target.value,
                                            },
                                        })
                                    }
                                    className={errors.building ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.building && (
                                    <TypingText text={errors.building} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>

                            <FormItem label="Street Name" required>
                                <Input
                                    value={formData.address.street}
                                    onChange={(e) => updateAddress("street", e.target.value)}

                                    className={errors.street ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.street && (
                                    <TypingText text={errors.street} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>

                            <FormItem label="City" required>
                                <Input
                                    value={formData.city}
                                    onChange={(e) => updateAddress("city", e.target.value)}


                                    className={errors.city ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.city && (
                                    <TypingText text={errors.city} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <FormItem label="State" required>
                                <Input
                                    value={formData.state}
                                    onChange={(e) => updateAddress("state", e.target.value)}

                                    className={errors.state ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.state && (
                                    <TypingText text={errors.state} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>

                            <FormItem label="Country of Residence" required>
                                <Input
                                    value={formData.country}
                                    onChange={(e) => updateAddress("country", e.target.value)}

                                    className={errors.country ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.country && (
                                    <TypingText text={errors.country} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>

                            <FormItem label="Closest Landmark" required>
                                <Input
                                    value={formData.landmark}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData, address: {
                                                ...formData.address,
                                                landmark: e.target.value,
                                            },
                                        })
                                    }
                                    className={errors.landmark ? "border-red-500 focus:ring-red-500" : ""}

                                />
                                {errors.landmark && (
                                    <TypingText text={errors.landmark} className="text-xs text-red-500 mt-1 italic" />

                                )}
                            </FormItem>
                        </div>


                        <div className="mt-10">
                            <div className="mb-4">
                                <h2 className="text-lg font-semibold">Identification</h2>
                                <p className="text-sm text-muted-foreground">
                                    To verify corporate’s identity, fill evidence of identification
                                </p>
                            </div>


                            <div className="mb-6">

                                {/*STEP 1: SELECT DOC*/}
                                {!selectedDoc && (
                                    <>
                                        <h2 className="text-lg font-semibold mb-3">
                                            Choose a type of document
                                        </h2>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {[
                                                { key: "passport", label: "Passport" },
                                                { key: "national_id", label: "National ID" },
                                                { key: "green_book", label: "Green Book" },
                                            ].map((doc) => (
                                                <button
                                                    key={doc.key}
                                                    type="button"
                                                    onClick={() => setSelectedDoc(doc.key)}
                                                    className="h-28 rounded-xl border flex flex-col items-center justify-center hover:border-primary transition-all">
                                                    <div className="text-2xl mb-1">📄</div>
                                                    <span className="text-sm font-medium">{doc.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}


                                {selectedDoc && (
                                    <div className="space-y-6">

                                        {/* HEADER */}
                                        <div className="flex items-center flex-wrap justify-between">
                                            <h2 className="text-lg font-semibold capitalize mt-2">
                                                Upload {selectedDoc.replace("_", " ")}
                                            </h2>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedDoc(null)
                                                    setFrontFile(null)
                                                    setBackFile(null)
                                                }}
                                                className="text-sm text-primary hover:underline mt-2"
                                            >
                                                Change document
                                            </button>
                                        </div>

                                        {selectedDoc === "passport" &&
                                            (
                                                <div className="mb-4">
                                                    <label className="cursor-pointer max-w-md">
                                                        <input
                                                            type="file"
                                                            hidden
                                                            onChange={(e) => handleRest(e.target.files[0])}
                                                        />

                                                        <div className="h-44 rounded-xl border-2 border-dashed flex flex-col items-center justify-center hover:border-primary transition-all">
                                                            {imgPreview ? (
                                                                <>
                                                                    <img
                                                                        src={imgPreview}
                                                                        alt="back Preview"
                                                                        className="h-30 w-30 object-contain"
                                                                    />

                                                                </>

                                                            ) : (
                                                                <>


                                                                    <div className=" mb-2"><Image className="w-8 h-8" /></div>
                                                                    <p className="text-sm">
                                                                        {frontFile ? frontFile.name : "Click to upload Document"}
                                                                    </p>
                                                                </>
                                                            )}
                                                        </div>
                                                        {errors.documentUpload && (
                                                            <p className="text-xs text-red-500 mt-1 italic">
                                                                {errors.documentUpload}
                                                            </p>
                                                        )}
                                                    </label>
                                                </div>
                                            )}

                                        {selectedDoc === "national_id" && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                                {/* FRONT */}
                                                <label className="cursor-pointer">
                                                    <input
                                                        type="file"
                                                        hidden
                                                        onChange={(e) => handleFrontFile(e.target.files[0])}
                                                    />

                                                    <div className="h-40 rounded-xl border-2 border-dashed  flex flex-col items-center justify-center  hover:border-primary transition-all">
                                                        {frontPreview ? (
                                                            <>
                                                                <img
                                                                    src={frontPreview}
                                                                    alt="Front Preview"
                                                                    className="h-30 w-30 object-contain"
                                                                />
                                                                <Button type="button" onClick={() => setFrontPreview(null)}>re-upload</Button>
                                                            </>
                                                        ) : (
                                                            <div>
                                                                <div className="flex justify-center mb-2"><Image className="w-8 h-8" /></div>
                                                                <p className="text-sm">
                                                                    {frontFile ? frontFile.name : "Click to upload Front Side"}
                                                                </p>
                                                            </div>

                                                        )}
                                                    </div>
                                                    {errors.frontFile && (
                                                        <p className="text-xs text-red-500 mt-1 italic">
                                                            {errors.frontFile}
                                                        </p>
                                                    )}

                                                </label>

                                                {/* BACK */}
                                                <label className="cursor-pointer">
                                                    <input
                                                        type="file"
                                                        hidden
                                                        onChange={(e) => handleBackFile(e.target.files[0])}
                                                    />
                                                    <div className="h-40 rounded-xl border-2 border-dashed flex flex-col items-center justify-center hover:border-primary transition-all">
                                                        {backPreview ? (
                                                            <>
                                                                <img
                                                                    src={backPreview}
                                                                    alt="back Preview"
                                                                    className="h-30 w-30 object-contain"
                                                                />
                                                                <Button type="button" onClick={() => setBackPreview(null)}>re-upload</Button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className=" mb-2"><Image className="w-8 h-8" /></div>
                                                                <p className="text-sm">
                                                                    {backFile ? backFile.name : "Click to upload Back Side"}
                                                                </p>
                                                            </>
                                                        )}
                                                    </div>
                                                    {errors.backFile && (
                                                        <p className="text-xs text-red-500 mt-1 italic">
                                                            {errors.backFile}
                                                        </p>
                                                    )}
                                                </label>
                                            </div>
                                        )}

                                        {selectedDoc === "green_book" && (
                                            <div className="mb-4">
                                                <label className="cursor-pointer max-w-md">
                                                    <input
                                                        type="file"
                                                        hidden
                                                        onChange={(e) => handleRest2(e.target.files[0])}
                                                    />

                                                    <div className="h-44 rounded-xl border-2 border-dashed flex flex-col items-center justify-center hover:border-primary transition-all">
                                                        {greenBKpreview ? (
                                                            <>
                                                                <img
                                                                    src={greenBKpreview}
                                                                    alt="back Preview"
                                                                    className="h-30 w-30 object-contain"
                                                                />

                                                            </>

                                                        ) : (
                                                            <>


                                                                <div className=" mb-2"><Image className="w-8 h-8" /></div>
                                                                <p className="text-sm">
                                                                    {frontFile ? frontFile.name : "Click to upload Document"}
                                                                </p>
                                                            </>
                                                        )}
                                                    </div>
                                                    {errors.documentUpload && (
                                                        <p className="text-xs text-red-500 mt-1 italic">
                                                            {errors.documentUpload}
                                                        </p>
                                                    )}
                                                </label>
                                            </div>
                                        )}



                                        <FormItem label="ID Number" required>
                                            <Input
                                                value={formData.identification.idNumber}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        identification: {
                                                            ...formData.identification,
                                                            idNumber: e.target.value,
                                                        },
                                                    })
                                                }
                                            />
                                        </FormItem>

                                    </div>
                                )}
                            </div>


                            {/* Identification fields */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormItem label="Identity Number" required>
                                    <Input
                                        value={formData.identification.idNumber}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData, identification: {
                                                    ...formData.identification,
                                                    idNumber: e.target.value,
                                                },
                                            })
                                        }
                                        className={errors.idNumber ? "border-red-500 focus:ring-red-500" : ""}

                                    />
                                    {errors.idNumber && (
                                        <TypingText text={errors.idNumber} className="text-xs text-red-500 mt-1 italic" />

                                    )}
                                </FormItem>
                                <FormItem label="Select ID Type" required>

                                    <Select
                                        value={formData.identification.idtype}
                                        onValueChange={(val) =>
                                            setFormData({
                                                ...formData,
                                                identification: {
                                                    ...formData.identification,
                                                    idtype: val,
                                                },
                                            })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select ID Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="passport">Passport</SelectItem>
                                            <SelectItem value="national_id">National ID</SelectItem>
                                            <SelectItem value="driving_license">Driving License</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.idtype && (
                                        <TypingText text={errors.idtype} className="text-xs text-red-500 mt-1 italic" />

                                    )}
                                </FormItem>

                                <FormItem label="Date of Expiry" required>
                                    <Input type="date"
                                        value={formData.identification.expiryDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData, identification: {
                                                    ...formData.identification,
                                                    expiryDate: e.target.value,
                                                },
                                            })
                                        }
                                        className={errors.expiryDate ? "border-red-500 focus:ring-red-500" : ""}

                                    />
                                    {errors.expiryDate && (
                                        <TypingText text={errors.expiryDate} className="text-xs text-red-500 mt-1 italic" />

                                    )}
                                </FormItem>

                                <FormItem label="Document Upload" required>
                                    <Input type="file" />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Supported format: jpg, png, pdf
                                    </p>
                                </FormItem>
                            </div>
                        </div>


                        {/* <div className="mt-12">
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold">Source of Income</h2>
                            <p className="text-sm text-muted-foreground">
                                Fill evidence of income to verify financial standings
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormItem label="Source of funds / income" required>
                                <Input placeholder="Where does the money come from" />
                            </FormItem>

                            <FormItem label="Monthly income" required>
                                <Input placeholder="Monthly income amount" />
                            </FormItem>

                            <FormItem label="Yearly income" required>
                                <Input placeholder="Total yearly income" />
                            </FormItem>
                        </div>
                    </div> */}


                        <div className="mt-8 flex items-start gap-2 p-2">
                            <input
                                type="checkbox"
                                // className="mt-1 accent-red-500"
                                className={`mt-1 primary rounded-md transition-all ${checkboxError ? "border border-red-500 animate-shake bg-red-500/5" : ""}`}
                                checked={accepted}
                                onChange={(e) => {
                                    setAccepted(e.target.checked);
                                    if (e.target.checked) setCheckboxError(false); // error clear
                                }}
                            />
                            <p className="text-sm">
                                All the personal information I have entered are correct.
                            </p>
                        </div>



                        <div className="mt-10 flex flex-col md:flex-row justify-between gap-4">
                            {/* <button className="border border-input px-6 py-2 rounded-md text-sm">
                            ← Back to Setup
                        </button> */}

                            <div className="flex gap-3">
                                <button className="border border-input px-6 py-2 rounded-md text-sm">
                                    Save as Draft
                                </button>

                                <button
                                    className={`relative flex items-center justify-center px-6 py-2 rounded-md text-sm ${loader
                                        ? "bg-primary/70 cursor-not-allowed"
                                        : "bg-primary text-primary-foreground"
                                        }`} onClick={handleSubmit}
                                    disabled={loader}
                                >
                                    <span className={loader ? "opacity-0" : "opacity-100"}>
                                        Save & Submit
                                    </span>

                                    {loader && (
                                        <span className="absolute inset-0 flex items-center justify-center gap-2">
                                            <div>Loading</div>   <Spinner />
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>


                    </Zoom>
                ) : (
                    <Zoom>
                        <Card className="p-6 space-y-8 w-full">
                            <TypingText text="KYC Review" className="text-3xl font-bold" />

                            {/* Personal Info */}
                            <Section title="Personal Information">
                                <Info label="Full Name" value={`${formData.firstName} ${formData.middleName} ${formData.lastName}`} />
                                <Info label="Gender" value={formData.gender} />
                                <Info label="Date of Birth" value={formatDate(formData.dob)} />
                                <Info label="Nationality" value={formData.nationality} />
                                <Info label="Phone" value={formData.phone} />
                                <Info label="Place of Birth" value={formData.placeOfBirth} />
                            </Section>

                            {/* Address */}
                            <Section title="Address">
                                <Info label="Building" value={formData.address.building} />
                                <Info label="Street" value={formData.address.street} />
                                <Info label="City" value={formData.address.city} />
                                <Info label="State" value={formData.address.state} />
                                <Info label="Country" value={formData.address.country} />
                                <Info label="Landmark" value={formData.address.landmark} />
                            </Section>

                            {/* Identification */}
                            <Section title="Identification">
                                <Info label="Document Type" value={formData.identification.idtype || "-"} />
                                <Info label="ID Number" value={formData.identification.idNumber || "-"} />
                                <Info label="Expiry Date" value={formData.identification.expiryDate || "-"} />
                            </Section>



                            {/* Actions */}
                            <div className="flex justify-between pt-6">
                                <button
                                    className="border px-6 py-2 rounded-md"
                                    onClick={() => setKycVerify(true)}
                                >
                                    ← Edit Details
                                </button>

                                {/* <button className="bg-primary text-primary-foreground px-6 py-2 rounded-md">
                                Confirm & Submit
                            </button> */}
                            </div>
                        </Card>
                    </Zoom>
                )
                }



            </div>
        </>
    )
}
