import React, { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogBody,
} from "@/components/animate-ui/components/radix/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Upload, X, ArrowBigLeftDash, CircleArrowLeft } from "lucide-react"
// import { Upload, X, ArrowBigLeftDash, } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import {
  addPaymentMethodApi,
  getPaymentMethodsApi,
  deletePaymentMethodApi,
  updatePaymentMethodApi,
  uploadPaymentImage,
  getPaymentMethodTypesApi,
} from "@/serviceApi/p2p/paymentMethod";
import { toast } from "sonner";
import { ca } from "date-fns/locale";
import { Card } from "@/components/ui/card";
export default function PaymentMethod() {
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [editId, setEditId] = useState(null);
  const [originalItemData, setOriginalItemData] = useState(null);

  const allowOnlyLetters = (value) => value.replace(/[^a-zA-Z\s]/g, "");
  const allowOnlyNumbers = (value) => value.replace(/[^0-9]/g, "");

  const navigate = useNavigate();
  // const [paymentMethodTypes, setPaymentMethodTypes] = useState([])

  // const fetchPaymentMethods = async () => {
  //     try {
  //         const res = await getPaymentMethodsApi();
  //         if (res.success) {
  //             const mapped = res.result.map(p => ({
  //                 id: p._id,
  //                 type: p.type,
  //                 isDefault: p.isDefault,
  //                 data: {
  //                     name: p.accHolderName,
  //                     upiId: p.upiId,
  //                     accountNumber: p.accountNumber,
  //                     ifsc: p.ifsc,
  //                     qr: p.qrCode,
  //                     bankName: p.bankName
  //                 }
  //             }));
  //             setPaymentMethods(mapped);
  //         }
  //     } catch (error) {
  //         console.error("Failed to fetch payment methods", error);
  //     }
  // };

  const [paymentList, setPaymentList] = useState([]);

  const getTypeConfig = (type) => {
    switch (type.toLowerCase()) {
      case "bank":
        return {
          value: "Bank Transfer (India)",
          color: "#facc15",
          recommended: true,
          backendType: "bank",
        };
      case "imps":
        return {
          value: "IMPS",
          color: "#22c55e",
          recommended: true,
          backendType: "imps",
        };
      case "upi":
        return {
          value: "UPI",
          color: "#a855f7",
          recommended: true,
          backendType: "upi",
        };
      case "gpay":
        return {
          value: "GPAY",
          color: "#4285F4",
          recommended: true,
          backendType: "gpay",
        };
      default:
        return {
          value: type,
          color: "#888",
          recommended: false,
          backendType: type,
        };
    }
  };

  const fetchPaymentTypes = async () => {
    try {
      const res = await getPaymentMethodTypesApi();
      if (res.success && Array.isArray(res.result)) {
        const mappedList = res.result.map((type) => getTypeConfig(type));
        setPaymentList(mappedList);
      }
    } catch (error) {
      console.error("Failed to fetch payment types", error);
      toast.error(error.message || error || "Failed to fetch payment types");
    }
  };
  //   console.log("********************", paymentList, "************");

  const fetchPaymentMethods = async () => {
    try {
      const res = await getPaymentMethodsApi();
      if (res.success) {
        const mapped = res.result.map((p) => {
          let uiType = p.type;
          if (p.type === "upi") uiType = "UPI";
          if (p.type === "bank") uiType = "Bank Transfer (India)";
          let displayType = p.type;
          const config = getTypeConfig(p.type);
          if (config) displayType = config.value;

          return {
            id: p._id,
            type: displayType,
            rawType: p.type,
            isDefault: p.isDefault,
            data: {
              name: p.accHolderName,
              upiId: p.upiId,
              accountNumber: p.accountNumber,
              ifsc: p.ifsc,
              qr: p.qrCode,
              bankName: p.bankName,
              accountType: p.accountType,
              bankBranch: p.bankBranch,
            },
          };
        });
        setPaymentMethods(mapped);
      }
    } catch (error) {
      console.error("Failed to fetch payment methods", error);
      toast.error(error.message || error || "Failed to fetch payment methods");
    }
  };

  React.useEffect(() => {
    fetchPaymentTypes();
    fetchPaymentMethods();
  }, []);

  const [paymentMethod, setPaymentMethod] = useState("");

  const getImageUrl = (path) => {
    if (!path) return "";
    // If it's already a full URL or a blob URL, return as is
    if (path.startsWith("blob:") || path.startsWith("http")) return path;

    // Build the full URL based on the backend base URL
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

    // Remove /api if present to get the root domain
    const rootUrl = baseUrl.endsWith("/api") ? baseUrl.slice(0, -4) : baseUrl;
    return `${rootUrl}${path}`;
  };

  const paymentCurrent =
    paymentList.find((c) => c.value === paymentMethod) || paymentList[0];

  //qr-upload

  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/bmp",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only JPG, JPEG, PNG, BMP, WEBP allowed");
      return;
    }

    if (selectedFile.size > 1024 * 1024) {
      setError("File size must be less than 1MB");
      return;
    }

    setError("");
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const onInputChange = (e) => {
    handleFile(e.target.files[0]);
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  // qr-end

  // upi form control
  const [upiForm, setUpiForm] = useState({
    name: "",
    upiId: "",
    qr: null,
  });

  const [upiError, setUpiError] = useState("");
  const [upiNameError, setUpiNameError] = useState("");

  const validateUpiName = (value) => {
    if (!value) return "Name is required";
    if (value.length < 3) return "Name must be at least 3 characters";
    return "";
  };

  const validateUpi = (value) => {
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

    if (!value) return "UPI ID is required";
    if (value.includes(" ")) return "UPI ID should not contain spaces";
    if (!upiRegex.test(value)) return "Invalid UPI ID format";

    return "";
  };

  //end

  // imps form control
  const [impsForm, setImpsForm] = useState({
    name: "",
    accountNumber: "",
    ifsc: "",
    bankName: "",
    accountType: "",
    bankBranch: "",
  });

  const [accountError, setAccountError] = useState("");
  const [ifscError, setIfscError] = useState("");

  const validateAccountNumber = (value) => {
    if (!value) return "Account number is required";
    if (!/^[0-9]+$/.test(value))
      return "Account number must contain only numbers";
    if (value.length < 6 || value.length > 18)
      return "Account number must be 6–18 digits";

    return "";
  };
  const validateIFSC = (value) => {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

    if (!value) return "IFSC code is required";
    if (!ifscRegex.test(value)) return "Invalid IFSC code format";

    return "";
  };

  //end

  // const handleSave = () => {

  //     const error = validateUpi(upiForm.upiId)
  //     if (error) {
  //         setUpiError(error)
  //         return
  //     }

  //     if (!upiForm.upiId) {
  //         alert("UPI ID required")
  //         return
  //     }

  //     // ✏️ EDIT MODE
  //     if (editId) {
  //         setPaymentMethods(prev =>
  //             prev.map(p =>
  //                 p.id === editId
  //                     ? {
  //                         ...p,
  //                         data: {
  //                             name: upiForm.name || "—",
  //                             upiId: upiForm.upiId,
  //                             qr: file || null,
  //                         },
  //                     }
  //                     : p
  //             )
  //         )
  //     }
  //     // ➕ ADD MODE
  //     else {
  //         setPaymentMethods(prev => {
  //             const hasDefault = prev.some(p => p.isDefault)

  //             return [
  //                 ...prev,
  //                 {
  //                     id: Date.now(),
  //                     type: "UPI",
  //                     isDefault: !hasDefault, // first one default
  //                     data: {
  //                         name: upiForm.name || "—",
  //                         upiId: upiForm.upiId,
  //                         qr: file || null,
  //                     },
  //                 },
  //             ]
  //         })
  //     }

  //     // 🔄 RESET & CLOSE
  //     setPaymentOpen(false)
  //     setEditId(null)
  //     setUpiForm({ name: "", upiId: "", qr: null })
  //     setFile(null)
  //     setPreview(null)
  // }

  const handleSave = async () => {
    try {
      let payload = {};
      let currentType = "";

      // ---------- UPI ----------
      if (paymentMethod === "UPI") {
        const nameErr = validateUpiName(upiForm.name);
        const upiIdErr = validateUpi(upiForm.upiId);

        setUpiNameError(nameErr);
        setUpiError(upiIdErr);

        if (nameErr || upiIdErr) {
          return;
        }
        currentType = "UPI";
        payload = {
          type: "upi",
          accHolderName: upiForm.name,
          upiId: upiForm.upiId,
        };
      }

      // ---------- GPAY ----------
      if (paymentMethod === "GPAY") {
        // Validate GPAY (assuming gpayForm is used)
        const nameErr = validateGpayName(gpayForm.name);
        const upiErr = validateGpayUpi(gpayForm.upiId);
        if (nameErr || upiErr) {
          setGpayNameError(nameErr);
          setGpayUpiError(upiErr);
          return;
        }
        currentType = "GPAY";
        payload = {
          type: "gpay",
          accHolderName: gpayForm.name,
          upiId: gpayForm.upiId,
        };
      }

      // ---------- IMPS ----------
      if (paymentMethod === "IMPS") {
        const accErr = validateAccountNumber(impsForm.accountNumber);
        const ifscErr = validateIFSC(impsForm.ifsc);

        setAccountError(accErr);
        setIfscError(ifscErr);

        if (accErr || ifscErr) {
          return;
        }

        currentType = "IMPS";
        payload = {
          type: "imps",
          accHolderName: impsForm.name || "—",
          accountNumber: impsForm.accountNumber,
          ifsc: impsForm.ifsc,
          bankName: impsForm.bankName,
          accountType: impsForm.accountType,
          bankBranch: impsForm.bankBranch,
        };
      }

      // ---------- BANK ----------
      if (paymentMethod === "Bank Transfer (India)") {
        const nameErr = validateBankName(bankForm.name);
        const accErr = validateBankAccountNumber(bankForm.accountNumber);
        const ifscErr = validateBankIFSC(bankForm.ifsc);
        const bankNameErr = validateBankBankName(bankForm.bankName);
        const branchErr = validateBankBranch(bankForm.bankBranch);
        const accountTypeErr =
          bankForm.accountType !== "savings" &&
            bankForm.accountType !== "current"
            ? "Account type must be either 'Savings' or 'Current'"
            : "";

        setBankNameError(nameErr);
        setBankAccountError(accErr);
        setBankIfscError(ifscErr);
        setBankBankNameError(bankNameErr);
        setBankBranchError(branchErr);
        setBankAccountTypeError(accountTypeErr);

        if (nameErr || accErr || ifscErr || bankNameErr || branchErr || accountTypeErr) {
          return;
        }

        currentType = "BANK";
        payload = {
          type: "bank",
          accHolderName: bankForm.name,
          accountNumber: bankForm.accountNumber,
          ifsc: bankForm.ifsc,
          bankName: bankForm.bankName,
          accountType: bankForm.accountType,
          bankBranch: bankForm.bankBranch,
        };
      }
      console.log("Payload before image upload:", payload);

      // Upload Image if exists
      if (file) {
        const uploadRes = await uploadPaymentImage(file);
        if (uploadRes.success) {
          payload.qrCode = uploadRes.result;
        }
      } else if (editId && !preview) {
        // If we are editing and preview is null, it means the image was removed
        payload.qrCode = "";
      }

      let res;
      if (editId) {
        res = await updatePaymentMethodApi(editId, payload);
      } else {
        res = await addPaymentMethodApi(payload);
      }

      if (res.success) {
        toast.success(res.message || "Saved successfully");
      }

      // Refresh
      await fetchPaymentMethods();

      // RESET
      setPaymentOpen(false);
      setEditId(null);
      resetAllForms();
    } catch (err) {
      console.error(err);
      toast.error(err.message || err || "Something went wrong");
    }
  };

  // const savePayment = () => {}

  const resetAllForms = () => {
    setUpiForm({ name: "", upiId: "", qr: null });
    setImpsForm({
      name: "",
      accountNumber: "",
      ifsc: "",
      bankName: "",
      accountType: "",
      bankBranch: "",
    });
    setBankForm({
      name: "",
      accountNumber: "",
      ifsc: "",
      bankName: "",
      accountType: "",
      bankBranch: "",
    });
    setGpayForm({ name: "", upiId: "", qr: null });
    setFile(null);
    setPreview(null);
    setError("");
    setUpiError("");
    setUpiNameError("");
    setAccountError("");
    setIfscError("");
    setGpayNameError("");
    setGpayUpiError("");
    setBankNameError("");
    setBankAccountError("");
    setBankIfscError("");
    setBankAccountTypeError("");
    setBankBankNameError("");
    setBankBranchError("");
  };

  //   const setAsDefault = async (id) => {
  //     try {
  //       await updatePaymentMethodApi(id, { isDefault: true });
  //       fetchPaymentMethods();
  //     } catch (error) {
  //       console.error("Failed to set default", error);
  //     }
  //   };
  const setAsDefault = async (id) => {
    setPaymentMethods((prev) =>
      prev.map((p) => ({
        ...p,
        isDefault: p.id === id,
      })),
    );

    try {
      const res = await updatePaymentMethodApi(id, { isDefault: true });
      if (res.success) {
        toast.success(res.message || "Default payment method updated");
      }
      // await fetchPaymentMethods();
    } catch (error) {
      console.error("Failed to set default", error);
      toast.error(error.message || error || "Failed to set default");
      fetchPaymentMethods();
    }
  };

  const deletePayment = async (id) => {
    try {
      const res = await deletePaymentMethodApi(id);
      if (res.success) {
        toast.success(res.message || "Payment method deleted");
      }
      fetchPaymentMethods();
    } catch (error) {
      console.error("Failed to delete", error);
      toast.error(error.message || error || "Failed to delete payment method");
    }
  };

  const [form, setForm] = useState({
    name: "",
    upiId: "",
    qr: null,
  });

  //   const editPayment = (item) => {
  //     setForm(item.data);
  //     setEditId(item.id);
  //     setPaymentMethod(item.type);
  //     setPaymentOpen(true);
  //   };

  const editPayment = (item) => {
    setEditId(item.id);
    setPaymentMethod(item.type);
    setPaymentOpen(true);

    // Reset everything first
    resetAllForms();

    // ---- UPI ----
    if (item.type === "UPI") {
      setUpiForm({
        name: item.data.name || "",
        upiId: item.data.upiId || "",
        qr: item.data.qr || null,
      });

      if (item.data.qr) {
        setPreview(getImageUrl(item.data.qr));
      }
    }

    // ---- GPAY ----
    if (item.type === "GPAY") {
      setGpayForm({
        name: item.data.name || "",
        upiId: item.data.upiId || "",
        qr: item.data.qr || null,
      });

      if (item.data.qr) {
        setPreview(getImageUrl(item.data.qr));
      }
    }

    // ---- IMPS ----
    if (item.type === "IMPS") {
      setImpsForm({
        name: item.data.name || "",
        accountNumber: item.data.accountNumber || "",
        ifsc: item.data.ifsc || "",
        bankName: item.data.bankName || "",
        accountType: item.data.accountType || "",
        bankBranch: item.data.bankBranch || "",
      });
    }

    // ---- BANK ----
    if (item.type === "Bank Transfer (India)") {
      setBankForm({
        name: item.data.name || "",
        accountNumber: item.data.accountNumber || "",
        ifsc: item.data.ifsc || "",
        bankName: item.data.bankName || "",
        accountType: item.data.accountType || "",
        bankBranch: item.data.bankBranch || "",
      });
      setFile(null);
    }

    setOriginalItemData(item.data);
  };

  // if (editId) {
  //     setPaymentMethods(prev =>
  //         prev.map(p =>
  //             p.id === editId
  //                 ? { ...p, data: form }
  //                 : p
  //         )
  //     )
  // }

  // gpay
  const [gpayForm, setGpayForm] = useState({
    name: "",
    upiId: "",
    qr: null,
  });

  const [gpayNameError, setGpayNameError] = useState("");
  const [gpayUpiError, setGpayUpiError] = useState("");

  const validateGpayName = (value) => {
    if (!value) return "Name is required";
    if (value.length < 3) return "Name must be at least 3 characters";
    return "";
  };

  const validateGpayUpi = (value) => {
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

    if (!value) return "Google Pay UPI ID is required";
    if (value.includes(" ")) return "UPI ID should not contain spaces";
    if (!upiRegex.test(value)) return "Invalid Google Pay UPI ID";

    return "";
  };

  const validateImage = (file) => {
    if (!file) return "QR code is required";

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/bmp",
    ];
    if (!allowedTypes.includes(file.type)) {
      return "Only PNG, JPG, JPEG, WEBP, BMP allowed";
    }

    const maxSize = 1 * 1024 * 1024;
    if (file.size > maxSize) {
      return "Image must be less than 1MB";
    }

    return "";
  };

  //bankform
  const [bankForm, setBankForm] = useState({
    name: "",
    accountType: "",
    accountNumber: "",
    bankBranch: "",
    ifsc: "",
    bankName: "",
  });

  const [bankNameError, setBankNameError] = useState("");
  const [bankAccountError, setBankAccountError] = useState("");
  const [bankIfscError, setBankIfscError] = useState("");
  const [bankAccountTypeError, setBankAccountTypeError] = useState("");
  const [bankBankNameError, setBankBankNameError] = useState("");
  const [bankBranchError, setBankBranchError] = useState("");

  const validateBankName = (value) => {
    if (!value) return "Account holder name is required";
    if (value.length < 3) return "Name must be at least 3 characters";
    return "";
  };

  const validateBankAccountNumber = (value) => {
    if (!value) return "Account number is required";
    if (!/^[0-9]+$/.test(value))
      return "Account number must contain only numbers";
    if (value.length < 6 || value.length > 18)
      return "Account number must be 6–18 digits";
    return "";
  };

  const validateBankIFSC = (value) => {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!value) return "IFSC code is required";
    if (!ifscRegex.test(value)) return "Invalid IFSC code format";
    return "";
  };

  const validateBankBankName = (value) => {
    if (!value) return "Bank name is required";
    if (value.length < 2) return "Bank name must be at least 2 characters";
    return "";
  };

  const validateBankBranch = (value) => {
    if (!value) return "Account opening branch is required";
    if (value.length < 2) return "Branch information must be at least 2 characters";
    return "";
  };
  //end bankform
  const [open, setOpen] = useState(false);

  // Helper function to check if form is valid and complete
  const isFormValid = () => {
    // UPI
    if (paymentMethod === "UPI") {
      return (
        upiForm.name &&
        upiForm.upiId &&
        !validateUpiName(upiForm.name) &&
        !validateUpi(upiForm.upiId)
      );
    }

    // GPAY
    if (paymentMethod === "GPAY") {
      return (
        gpayForm.name &&
        gpayForm.upiId &&
        !validateGpayName(gpayForm.name) &&
        !validateGpayUpi(gpayForm.upiId)
      );
    }

    // IMPS
    if (paymentMethod === "IMPS") {
      return (
        impsForm.name &&
        impsForm.accountNumber &&
        impsForm.ifsc &&
        !validateAccountNumber(impsForm.accountNumber) &&
        !validateIFSC(impsForm.ifsc)
      );
    }

    // Bank Transfer
    if (paymentMethod === "Bank Transfer (India)") {
      return (
        bankForm.name &&
        bankForm.accountNumber &&
        bankForm.ifsc &&
        bankForm.bankName &&
        bankForm.bankBranch &&
        bankForm.accountType &&
        !validateBankName(bankForm.name) &&
        !validateBankAccountNumber(bankForm.accountNumber) &&
        !validateBankIFSC(bankForm.ifsc) &&
        !validateBankBankName(bankForm.bankName) &&
        !validateBankBranch(bankForm.bankBranch)
      );
    }

    return false;
  };

  const isDirty = () => {
    if (!editId || !originalItemData) return true;

    if (paymentMethod === "UPI") {
      return (
        upiForm.name !== (originalItemData.name || "") ||
        upiForm.upiId !== (originalItemData.upiId || "") ||
        file !== null ||
        (originalItemData.qr && preview === null)
      );
    }

    if (paymentMethod === "GPAY") {
      return (
        gpayForm.name !== (originalItemData.name || "") ||
        gpayForm.upiId !== (originalItemData.upiId || "") ||
        file !== null ||
        (originalItemData.qr && preview === null)
      );
    }

    if (paymentMethod === "IMPS") {
      return (
        impsForm.name !== (originalItemData.name || "") ||
        impsForm.accountNumber !== (originalItemData.accountNumber || "") ||
        impsForm.ifsc !== (originalItemData.ifsc || "") ||
        impsForm.bankName !== (originalItemData.bankName || "") ||
        impsForm.accountType !== (originalItemData.accountType || "") ||
        impsForm.bankBranch !== (originalItemData.bankBranch || "")
      );
    }

    if (paymentMethod === "Bank Transfer (India)") {
      return (
        bankForm.name !== (originalItemData.name || "") ||
        bankForm.accountNumber !== (originalItemData.accountNumber || "") ||
        bankForm.ifsc !== (originalItemData.ifsc || "") ||
        bankForm.bankName !== (originalItemData.bankName || "") ||
        bankForm.accountType !== (originalItemData.accountType || "") ||
        bankForm.bankBranch !== (originalItemData.bankBranch || "")
      );
    }

    return true;
  };

  const cancelForm = () => {
    resetAllForms();
    setEditId(null);
    setPaymentMethod("");
    setPaymentOpen(false);
  };


  return (
    <div className="p-4 w-full">
      <div class="max-w-7xl mx-auto flex flex-col gap-10">
        <div className="flex  gap-3">
          <CircleArrowLeft
            className="h-9 w-9 mb-1 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-white p-1"
            onClick={() => navigate(-1)}
          />
          <TypingText text="payment method" className="text-2xl font-bold" />
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-5">
          <div className="bg-[image:var(--glass-bg)]  backdrop-blur-md rounded-md p-4">
            P2P payment methods: When you sell cryptocurrencies, the payment
            method added will be displayed to buyer as options to accept
            payment, please ensure that the account owner’s name is consistent
            with your verified name on Binance. You can add up to 20 payment
            methods.
          </div>
          <div className="bg-muted rounded-md p-4">
            <LiquidButton onClick={() => setPaymentOpen(true)}>
              {" "}
              <Plus /> Add payment method
            </LiquidButton>
          </div>
        </div>

        {/* <div className="mt-4">
          {paymentMethods.map((item) => (
            <div key={item.id} className="border rounded-lg bg-black">
        
              <div className="flex justify-between items-center bg-muted px-4 py-3">
                <div className="flex gap-2 items-center">
                  <span className="font-semibold">{item.type}</span>

                  {item.isDefault && (
                    <span className="bg-green-600 text-xs px-2 py-1 rounded">
                      Default
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                 
                  {!item.isDefault && (
                    <button
                      className="bg-blue-500 px-3 py-1 rounded text-sm"
                      onClick={() => setAsDefault(item.id)}
                    >
                      Set As Default
                    </button>
                  )}

                  <button
                    className="bg-blue-600 px-3 py-1 rounded text-sm"
                    onClick={() => editPayment(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="bg-red-600 px-3 py-1 rounded text-sm"
                    onClick={() => deletePayment(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>

             
              <div className="grid grid-cols-3 gap-6 px-4 py-6 text-sm">
                <div>
                  <p className="text-muted-foreground">Name</p>
                  <p>{item.data.name}</p>
                </div>

                <div>
                  <p className="text-muted-foreground">
                    {item.type === "UPI" && "UPI ID"}
                    {item.type === "GPAY" && "Google Pay UPI ID"}
                    {(item.type === "IMPS" ||
                      item.type === "Bank Transfer (India)") &&
                      "Account Number"}{" "}
                  </p>
                  <p>
                    {item.type === "UPI" || item.type === "GPAY"
                      ? item.data.upiId
                      : item.data.accountNumber}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground">
                    {item.type === "UPI" || item.type === "GPAY"
                      ? "QR Image"
                      : "IFSC Code"}
                  </p>
                  <p>
                    {item.type === "UPI" || item.type === "GPAY"
                      ? item.data.qr
                        ? "Uploaded"
                        : "-"
                      : item.data.ifsc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div> */}
        <Card className="border border-[var(--border)] rounded-2xl p-8">
          <div className="space-y-5 ">
            {paymentMethods.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-muted/10 hover:bg-muted/20 transition-all"
              >
                {/* HEADER */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-6 py-4 border-b border-border">

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-base tracking-wide text-gray-50">
                      {item.type}
                    </span>

                    {item.isDefault && (
                      <span className="bg-green-600/20 text-green-500 text-xs px-2 py-1 rounded-md">
                        Default
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!item.isDefault && (
                      <button
                        className="px-3 py-1.5 text-xs rounded-md border border-blue-500 text-blue-500 hover:bg-blue-500/10 transition"
                        onClick={() => setAsDefault(item.id)}
                      >
                        Set As Default
                      </button>
                    )}

                    <button
                      className="px-3 py-1.5 text-xs rounded-md border border-blue-600 text-blue-600 hover:bg-blue-600/10 transition"
                      onClick={() => editPayment(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="px-3 py-1.5 text-xs rounded-md border border-red-500 text-red-500 hover:bg-red-500/10 transition"
                      onClick={() => deletePayment(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* BODY */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 px-6 py-6 text-sm">

                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider ">
                      Name
                    </p>
                    <p className="font-medium break-all text-gray-50">
                      {item.data.name}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">
                      {item.type === "UPI" && "UPI ID"}
                      {item.type === "GPAY" && "Google Pay UPI ID"}
                      {(item.type === "IMPS" ||
                        item.type === "Bank Transfer (India)") &&
                        "Account Number"}
                    </p>

                    <p className="font-medium break-all text-gray-50">
                      {item.type === "UPI" || item.type === "GPAY"
                        ? item.data.upiId
                        : item.data.accountNumber}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">
                      {item.type === "UPI" || item.type === "GPAY"
                        ? "QR Image"
                        : "IFSC Code"}
                    </p>

                    <p className="font-medium break-all">
                      {item.type === "UPI" || item.type === "GPAY"
                        ? item.data.qr
                          ? "Uploaded"
                          : "-"
                        : item.data.ifsc}
                    </p>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
         */}
        <Dialog
          open={paymentOpen}
          onOpenChange={(value) => {
            setPaymentOpen(value);

            if (!value) {
              cancelForm();
            }
          }}
        >
          <DialogContent className="max-w-md rounded-2xl text-white">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">
                Set my payment method
              </DialogTitle>
            </DialogHeader>

            {["Bank Transfer (India)", "IMPS", "UPI"].includes(
              paymentMethod,
            ) && (
                <div className="bg-muted rounded-md p-2 text-sm">
                  Tips: The added payment method will be shown to the buyer during
                  the transaction to accept fiat transfers. Please ensure that the
                  information is correct, real, and matches your KYC information
                  on Binance.
                </div>
              )}
            <DialogBody>
              <div className="space-y-2 min-h-[300px]">
                <label className="text-sm text-muted-foreground">
                  Payment Method
                </label>

                <Select
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                  disabled={!!editId}
                >
                  <SelectTrigger className="h-12 rounded-xl border border-yellow-500 bg-[#020617] px-4 text-sm hover:bg-[#020617]/80">
                    <SelectValue placeholder="Select Payment Method" />
                  </SelectTrigger>

                  <SelectContent className="w-[360px] p-0 rounded-xl border border-border bg-[#020617]">
                    <div className="max-h-[300px] overflow-y-auto">
                      {paymentList.map((c) => (
                        <SelectItem
                          key={c.value}
                          value={c.value}
                          className="flex items-center justify-between px-3 py-3"
                        >
                          {/* Left indicator */}
                          <div className="flex items-center gap-3">
                            <span
                              className="h-3 w-1 rounded-full"
                              style={{ backgroundColor: c.color }}
                            />

                            <div className="flex gap-2 items-center">
                              <span className="text-sm font-medium">
                                {c.value}
                              </span>

                              {c.recommended && (
                                <span className="w-fit rounded-md bg-yellow-500/20 px-2 py-[2px] text-xs text-yellow-400">
                                  Recommended
                                </span>
                              )}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </div>
                  </SelectContent>
                </Select>

                {paymentMethod === "Bank Transfer (India)" && (
                  <div className="mt-4 space-y-4 rounded-xl border max-h-[300px] overflow-y-auto border-border  p-4">
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Account holder name
                      </label>
                      <Input
                        value={bankForm.name}
                        className={cn(
                          "mt-1",
                          bankNameError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setBankForm({ ...bankForm, name: value });
                          setBankNameError(validateBankName(value));
                        }}
                      />

                      {bankNameError && (
                        <p className="text-xs text-red-500 mt-1">
                          {bankNameError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        Account no.
                      </label>
                      <Input
                        placeholder="Enter your bank account number"
                        value={bankForm.accountNumber}
                        className={cn(
                          "mt-1",
                          bankAccountError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = allowOnlyNumbers(e.target.value);
                          setBankForm({ ...bankForm, accountNumber: value });
                          setBankAccountError(validateBankAccountNumber(value));
                        }}
                      />

                      {bankAccountError && (
                        <p className="text-xs text-red-500 mt-1">
                          {bankAccountError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        IFSC code
                      </label>
                      <Input
                        placeholder="Enter IFSC code"
                        value={bankForm.ifsc}
                        className={cn(
                          "mt-1 uppercase",
                          bankIfscError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase();
                          setBankForm({ ...bankForm, ifsc: value });
                          setBankIfscError(validateBankIFSC(value));
                        }}
                      />

                      {bankIfscError && (
                        <p className="text-xs text-red-500 mt-1">
                          {bankIfscError}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Account Type
                      </label>
                      <Select
                        value={bankForm.accountType}
                        onValueChange={(value) => {
                          setBankForm({ ...bankForm, accountType: value });
                          setBankAccountTypeError("");
                        }}
                      >
                        <SelectTrigger className="mt-1 bg-background border-input">
                          <SelectValue placeholder="Select Account Type" />
                        </SelectTrigger>
                        <SelectContent className="bg-background border-input">
                          <SelectItem value="savings">Savings</SelectItem>
                          <SelectItem value="current">Current</SelectItem>
                        </SelectContent>
                      </Select>
                      {bankAccountTypeError && (
                        <p className="text-xs text-red-500 mt-1">
                          {bankAccountTypeError}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Bank name
                      </label>
                      <Input
                        placeholder="Enter the name of your bank"
                        className={cn(
                          "mt-1",
                          bankBankNameError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        value={bankForm.bankName}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setBankForm({ ...bankForm, bankName: value });
                          setBankBankNameError(validateBankBankName(value));
                        }}
                      />
                      {bankBankNameError && (
                        <p className="text-xs text-red-500 mt-1">
                          {bankBankNameError}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Account opening branch
                      </label>
                      <Input
                        placeholder="Enter bank branch information"
                        className={cn(
                          "mt-1",
                          bankBranchError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        value={bankForm.bankBranch}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setBankForm({
                            ...bankForm,
                            bankBranch: value,
                          });
                          setBankBranchError(validateBankBranch(value));
                        }}
                      />
                      {bankBranchError && (
                        <p className="text-xs text-red-500 mt-1">
                          {bankBranchError}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {paymentMethod === "IMPS" && (
                  <div className="mt-4 space-y-4 rounded-xl border max-h-[300px] overflow-y-auto border-border  p-4">
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Name
                      </label>
                      <Input
                        value={impsForm.name}
                        className="mt-1"
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setImpsForm({ ...impsForm, name: value });
                        }}
                      />
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        Bank Account/Card Number
                      </label>
                      <Input
                        placeholder="Enter bank account number"
                        value={impsForm.accountNumber}
                        className={cn(
                          "mt-1",
                          accountError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = allowOnlyNumbers(e.target.value);
                          setImpsForm({ ...impsForm, accountNumber: value });
                          setAccountError(validateAccountNumber(value));
                        }}
                      />

                      {accountError && (
                        <p className="text-xs text-red-500 mt-1">
                          {accountError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        IFSC code
                      </label>
                      <Input
                        placeholder="Enter IFSC code"
                        value={impsForm.ifsc}
                        className={cn(
                          "mt-1 uppercase",
                          ifscError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase();
                          setImpsForm({ ...impsForm, ifsc: value });
                          setIfscError(validateIFSC(value));
                        }}
                      />

                      {ifscError && (
                        <p className="text-xs text-red-500 mt-1">{ifscError}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Bank name (Optional)
                      </label>
                      <Input
                        placeholder="Enter the name of your bank"
                        className="mt-1"
                        value={impsForm.bankName}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setImpsForm({ ...impsForm, bankName: value });
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Account Type
                      </label>
                      <Select
                        value={impsForm.accountType}
                        onValueChange={(value) => {
                          setImpsForm({ ...impsForm, accountType: value });
                        }}
                      >
                        <SelectTrigger className="mt-1 bg-background border-input">
                          <SelectValue placeholder="Select Account Type" />
                        </SelectTrigger>
                        <SelectContent className="bg-background border-input">
                          <SelectItem value="savings">Savings</SelectItem>
                          <SelectItem value="current">Current</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Account opening branch
                      </label>
                      <Input
                        placeholder="Enter bank branch information"
                        className="mt-1"
                        value={impsForm.bankBranch}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setImpsForm({
                            ...impsForm,
                            bankBranch: value,
                          });
                        }}
                      />
                    </div>
                    <div className="bg-muted rounded-md p-2 text-sm">
                      Warning:This is an IMPS payment method that requires you
                      to enter an Indian bank account number and IFSC code.
                    </div>
                  </div>
                )}

                {paymentMethod === "UPI" && (
                  <div className="mt-4 space-y-4 rounded-xl border max-h-[300px] overflow-y-auto border-border  p-4">
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Name
                      </label>
                      <Input
                        value={upiForm.name}
                        className={cn(
                          "mt-1 bg-muted",
                          upiNameError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setUpiForm({ ...upiForm, name: value });
                          setUpiNameError(validateUpiName(value));
                        }}
                      />
                      {upiNameError && (
                        <p className="text-xs text-red-500 mt-1">
                          {upiNameError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        UPI ID
                      </label>
                      <Input
                        placeholder="Enter your UPI ID"
                        className={cn(
                          "mt-1",
                          upiError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        value={upiForm.upiId}
                        onChange={(e) => {
                          const value = e.target.value;
                          setUpiForm({ ...upiForm, upiId: value });
                          setUpiError(validateUpi(value));
                        }}
                      />
                      {upiError && (
                        <p className="text-xs text-red-500 mt-1">{upiError}</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm text-muted-foreground">
                        Payment QR code (Optional)
                      </label>

                      {/* Upload Box */}
                      {/* {!preview ? (
                        <div
                          onClick={() => fileRef.current.click()}

                          className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center
                                                rounded-lg border border-dashed border-border
                                                bg-background hover:bg-muted transition"
                        >
                          <Upload className="h-5 w-5 text-muted-foreground" />
                          <span className="mt-1 text-sm text-muted-foreground">
                            Upload
                          </span>

                          <input
                            ref={fileRef}
                            type="file"
                            hidden
                            onChange={onInputChange}
                          />
                        </div>
                      ) : ( */}
                      {/* Preview  */}
                      {/* <div className="relative h-28 w-28 rounded-lg border border-border">
                          <img
                            src={preview}
                            alt="QR Preview"
                            className="h-full w-full rounded-lg object-cover"
                          />

                          <button
                            onClick={removeFile}
                            className="absolute -right-2 -top-2 rounded-full bg-background p-1 shadow"
                          >
                            <X className="h-4 w-4 text-primary" />
                          </button>
                        </div>
                      )} */}
                      {!preview ? (
                        <div
                          onClick={() => fileRef.current.click()}
                          className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center
               rounded-lg border border-dashed border-border
               bg-background hover:bg-muted transition"
                        >
                          <Upload className="h-5 w-5 text-muted-foreground" />
                          <span className="mt-1 text-sm text-muted-foreground">
                            Upload
                          </span>

                          <input
                            ref={fileRef}
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={onInputChange}
                          />
                        </div>
                      ) : (
                        <div className="relative h-28 w-28 rounded-lg border border-border">
                          <img
                            src={preview}
                            alt="QR Preview"
                            className="h-full w-full rounded-lg object-cover"
                          />

                          <button
                            type="button"
                            onClick={removeFile}
                            className="absolute -right-2 -top-2 rounded-full bg-background p-1 shadow"
                          >
                            <X className="h-4 w-4 text-primary" />
                          </button>
                        </div>
                      )}

                      {/* Info */}
                      <p className="text-xs text-muted-foreground">
                        JPG/JPEG/PNG/BMP, less than 1MB
                      </p>

                      {error && <p className="text-xs text-red-500">{error}</p>}
                    </div>

                    <div className="bg-muted rounded-md p-2 text-sm">
                      Warning:This is a UPI payment method that requires you to
                      enter your UPI ID and optional QR code.
                    </div>
                  </div>
                )}
                {paymentMethod === "GPAY" && (
                  <div className="mt-4 space-y-4 rounded-xl border p-4">
                    <div>
                      <label className="text-sm text-muted-foreground">
                        Name
                      </label>
                      <Input
                        value={gpayForm.name}
                        className={cn(
                          gpayNameError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = allowOnlyLetters(e.target.value);
                          setGpayForm({ ...gpayForm, name: value });
                          setGpayNameError(validateGpayName(value));
                        }}
                      />

                      {gpayNameError && (
                        <p className="text-xs text-red-500 mt-1">
                          {gpayNameError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        Google Pay UPI ID
                      </label>
                      <Input
                        placeholder="name@okicici"
                        value={gpayForm.upiId}
                        className={cn(
                          gpayUpiError &&
                          "border-red-500 focus-visible:ring-red-500",
                        )}
                        onChange={(e) => {
                          const value = e.target.value;
                          setGpayForm({ ...gpayForm, upiId: value });
                          setGpayUpiError(validateGpayUpi(value));
                        }}
                      />

                      {gpayUpiError && (
                        <p className="text-xs text-red-500 mt-1">
                          {gpayUpiError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground">
                        Google Pay QR (Optional)
                      </label>
                      {!preview ? (
                        <div
                          onClick={() => fileRef.current.click()}
                          className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center
                                                rounded-lg border border-dashed border-border
                                                bg-background hover:bg-muted transition"
                        >
                          <Upload className="h-5 w-5 text-muted-foreground" />
                          <span className="mt-1 text-sm text-muted-foreground">
                            Upload
                          </span>

                          <input
                            ref={fileRef}
                            type="file"
                            hidden
                            onChange={onInputChange}
                          />
                        </div>
                      ) : (
                        /* Preview */
                        <div className="relative h-28 w-28 rounded-lg border border-border">
                          <img
                            src={preview}
                            alt="QR Preview"
                            className="h-full w-full rounded-lg object-cover"
                          />

                          <button
                            onClick={removeFile}
                            className="absolute -right-2 -top-2 rounded-full bg-background p-1 shadow"
                          >
                            <X className="h-4 w-4 text-primary" />
                          </button>
                        </div>
                      )}

                      <p className="text-xs text-muted-foreground">
                        JPG/JPEG/PNG/BMP, less than 1MB
                      </p>

                      {error && <p className="text-xs text-red-500">{error}</p>}
                    </div>
                  </div>
                )}
              </div>
            </DialogBody>
            <DialogFooter className="flex !justify-between items-center gap-2 w-full modal-btn">
              <LiquidButton
                className="modalCnc-btn w-full"
                onClick={() => cancelForm()}
              >
                Cancel
              </LiquidButton>
              <LiquidButton
                className="modalCnfrm-btn w-full"
                onClick={handleSave}
                disabled={!isFormValid() || !isDirty()}
              >
                Save
              </LiquidButton>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
