import React, { useEffect, useState, useMemo } from "react";
import {
    Box,
    Paper,
    Table,
    TableHead,
    TableBody,
    TableCell,
    TableRow,
    TablePagination,
    IconButton,
    TextField,
    Button,
    InputAdornment,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Menu,
    MenuItem,
    TableContainer,
    Avatar,
    Stack,
    Tooltip,
    Divider,
    Chip,
    Drawer,
    Grid,
    Accordion,
    AccordionSummary,
    AccordionDetails
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import AddIcon from "@mui/icons-material/Add";
import FileDownloadDoneIcon from '@mui/icons-material/FileDownloadDone';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import BlockIcon from "@mui/icons-material/Block";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import MemberView from "./MemberView";
import MemberEditPage from "./MemberEdit.jsx";
import { generateMembersListPDF } from "./MemberDetailsPdf.jsx";
import { generateMembersExcel } from "./MemberDetailsExcel.jsx";

import {
    fetchAllMembers,
    deleteMember,
    clearSuccessMessage,
    clearError,
    updateMemberStatus
} from "../../features/member/memberSlice";

// ------------------ Helper map & util functions ------------------
export const FIELD_MAP = {
    // -------- PERSONAL DETAILS --------
    "personalDetails.nameOfMember": "Member Name",
    "personalDetails.membershipNumber": "Membership No",
    "personalDetails.nameOfFather": "Father's Name",
    "personalDetails.nameOfMother": "Mother's Name",
    "personalDetails.dateOfBirth": "Date of Birth",
    "personalDetails.ageInYears": "Age (Years)",
    "personalDetails.membershipDate": "Membership Date",
    "personalDetails.gender": "Gender",
    "personalDetails.maritalStatus": "Marital Status",
    "personalDetails.religion": "Religion",
    "personalDetails.caste": "Category",
    "personalDetails.phoneNo1": "Primary Number",
    "personalDetails.phoneNo2": "Secondary Number",
    "personalDetails.whatsapp": "Whatsapp Number",
    "personalDetails.emailId1": "Primary Email",
    "personalDetails.emailId2": "Secondary Email",
    "personalDetails.emailId3": "Optional Email",
    "personalDetails.landlineNo": "Landline No.",
    "personalDetails.landlineOffice": "Landline No Office",
    "personalDetails.resignationDate": "Resignation Date",
    "creditDetails.cibilScore": "CIBIL Score",

    // -------- ADDRESS DETAILS --------
    "addressDetails.permanentAddress": "Permanent Address",
    "addressDetails.currentResidentalAddress": "Current Address",
    "addressDetails.residenceType": "Residence Type",
    "addressDetails.permanentAddressBillPhoto": "Permanent - Bill Photo",
    "addressDetails.currentResidentalBillPhoto": "Current - Bill Photo",
    "addressDetails.previousCurrentAddress": "Previous Addresses",

    // -------- DOCUMENTS --------
    "documents.passportSize": "Passport Size Photo",
    "documents.panNo": "PAN Number",
    "documents.panNoPhoto": "PAN Photo",
    "documents.aadhaarNo": "Aadhaar Number",
    "documents.aadhaarNoPhoto": "Aadhaar Photo",
    "documents.drivingLicense": "Driving License Number",
    "documents.drivingLicensePhoto": "DL Photo",
    "documents.voterId": "Voter ID Number",
    "documents.voterIdPhoto": "Voter ID Photo",
    "documents.rationCard": "Ration Card Number",
    "documents.rationCardPhoto": "Ration Card Photo",
    "documents.passportNo": "Passport Number",
    "documents.passportNoPhoto": "Passport Photo",
    "documents.signedPhoto": "Signed Photo",

    // -------- PROFESSIONAL DETAILS --------
    "professionalDetails.qualification": "Qualification",
    "professionalDetails.occupation": "Occupation",
    "professionalDetails.serviceDetails.fullNameOfCompany": "Name of Company",
    "professionalDetails.serviceDetails.addressOfCompany": "Address of Company",
    "professionalDetails.serviceDetails.designation": "Designation",
    "professionalDetails.serviceDetails.department": "Department",
    "professionalDetails.serviceDetails.employeeCode": "Employee Code",
    "professionalDetails.serviceDetails.officeNo": "Office No.",
    "professionalDetails.serviceDetails.dateOfJoining": "dateOfJoining",
    "professionalDetails.serviceDetails.dateOfRetirement": "Date of Retirement",
    "professionalDetails.serviceDetails.monthlyIncome": "Monthly Income",
    "professionalDetails.serviceDetails.idCard": "Id Card",
    "professionalDetails.serviceDetails.monthlySlip": "monthlySlip",
    "professionalDetails.serviceDetails.bankStatement": "bankStatement",

    // -------- NOMINEE DETAILS (FIXED!) --------
    "nomineeDetails.nomineeName": "Nominee Name",
    "nomineeDetails.relationWithApplicant": "Relation with Applicant",
    "nomineeDetails.nomineeMobileNo": "Nominee Mobile Number",
    "nomineeDetails.introduceBy": "Introduced By",
    "nomineeDetails.memberShipNo": "Membership Number",

    // -------- FINANCIAL DETAILS --------
    "financialDetails.shareCapital": "Share Capital",
    "financialDetails.optionalDeposit": "Optional Deposit",
    "financialDetails.compulsory": "Compulsory Deposit",

    // -------- BANK DETAILS --------
    "bankDetails": "Bank Details",
};

export const getValueByPath = (obj, path) => {
    if (!path) return undefined;
    const parts = path.split(".");
    let cur = obj;
    for (const p of parts) {
        if (cur === undefined || cur === null) return undefined;
        cur = cur[p];
    }
    return cur;
};

export const setValueByPath = (obj, path, value) => {
    const parts = path.split(".");
    const newObj = JSON.parse(JSON.stringify(obj));
    let current = newObj;

    for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
            current[parts[i]] = {};
        }
        current = current[parts[i]];
    }

    current[parts[parts.length - 1]] = value;
    return newObj;
};

export const isMissing = (value) => {
    if (value === undefined || value === null) return true;
    if (typeof value === "string") return value.trim() === "";
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === "object") return Object.keys(value).length === 0;
    return false;
};

export const formatValueForUI = (value) => {
    if (isMissing(value)) return <span style={{ color: 'red', fontWeight: 700 }}>Missing</span>;

    // Date formatter
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        const date = new Date(value);
        return `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`;
    }

    // Address formatter
    if (typeof value === "object" && value.flatHouseNo && value.city) {
        const { flatHouseNo, areaStreetSector, locality, landmark, city, state, pincode } = value;
        return [flatHouseNo, areaStreetSector, locality, landmark, city, state, pincode]
            .filter(Boolean)
            .join(", ");
    }

    // Image
    if (typeof value === "string" && (value.startsWith("http") || value.startsWith("https"))) {
        return (
            <div>
                <img src={value} alt="doc" style={{ maxWidth: 120, maxHeight: 120, borderRadius: 4 }} />
                <div style={{ marginTop: 6 }}>
                    <a href={value} target="_blank" rel="noreferrer">View Full Image</a>
                </div>
            </div>
        );
    }

    // Array
    if (Array.isArray(value)) {
        return value.join(", ");
    }

    // OBJECT FIX — prevents showing unwanted fields
    if (typeof value === "object") {
        // If it's serviceDetails → show only monthlyIncome
        if (value.monthlyIncome !== undefined) {
            return value.monthlyIncome;
        }
        // Otherwise do not show object keys
        return "";
    }

    // Boolean
    if (typeof value === "boolean") return value ? "Yes" : "No";

    return String(value);
};

export const getTitleForMember = (member) => {
    if (!member) return "";
    const explicitTitle = (getValueByPath(member, "personalDetails.title") || "").toString().trim();
    if (explicitTitle) return explicitTitle;

    const gender = (getValueByPath(member, "personalDetails.gender") || "").toString().trim().toLowerCase();
    const marital = (getValueByPath(member, "personalDetails.maritalStatus") || "").toString().trim().toLowerCase();

    if (gender === "male" || gender === "m") return "Mr.";
    if (gender === "female" || gender === "f") {
        if (marital === "married") return "Mrs.";
        return "Ms.";
    }
    return "";
};

export const formatMemberName = (member) => {
    const name = getValueByPath(member, "personalDetails.nameOfMember") || "";
    const title = getTitleForMember(member);
    if (!name) return "—";
    return title ? `${title} ${name}` : name;
};

export const formatFatherName = (member) => {
    const fatherName = getValueByPath(member, "personalDetails.nameOfFather") || "";
    const fatherTitle = getValueByPath(member, "personalDetails.fatherTitle") || "";

    if (!fatherName) return "—";

    return fatherTitle ? `${fatherTitle} ${fatherName}` : fatherName;
};

// ------------------ Active Filters Display Component ------------------
const ActiveFiltersDisplay = ({ filters, onRemoveFilter, onClearAll }) => {
    const activeFilters = [];
    
    // Check each filter and add to active filters if has value
    Object.entries(filters).forEach(([key, value]) => {
        if (value && value.toString().trim() !== '') {
            let label = '';
            let displayValue = value;
            
            // Map filter keys to user-friendly labels
            const labelMap = {
                name: 'Name',
                membershipNumber: 'Member No',
                phone: 'Phone',
                email: 'Email',
                fatherName: "Father's Name",
                introducedBy: 'Introduced By',
                city: 'City',
                state: 'State',
                pincode: 'Pincode',
                occupation: 'Occupation',
                qualification: 'Qualification',
                caste: 'Caste',
                religion: 'Religion',
                gender: 'Gender',
                status: 'Status',
                minAge: 'Min Age',
                maxAge: 'Max Age'
            };
            
            // Special handling for age range
            if (key === 'minAge' || key === 'maxAge') {
                if (filters.minAge && filters.maxAge) {
                    // Don't add individually if we'll add combined age range
                    return;
                }
            }
            
            if (labelMap[key]) {
                label = labelMap[key];
                
                // Format gender values
                if (key === 'gender') {
                    displayValue = value === 'male' ? 'Male' : 
                                  value === 'female' ? 'Female' : 
                                  value === 'm' ? 'Male' : 
                                  value === 'f' ? 'Female' : value;
                }
                
                // Format status values
                if (key === 'status') {
                    displayValue = value === 'active' ? 'Active' : 
                                  value === 'inactive' ? 'Inactive' : value;
                }
                
                activeFilters.push({ key, label, value: displayValue });
            }
        }
    });
    
    // Add combined age range filter if both min and max are set
    if (filters.minAge && filters.maxAge) {
        activeFilters.push({
            key: 'ageRange',
            label: 'Age Range',
            value: `${filters.minAge} - ${filters.maxAge} years`
        });
    }
    
    if (activeFilters.length === 0) return null;
    
    return (
        <Box sx={{ mb: 2, p: 1.5, bgcolor: '#f5f5f5', borderRadius: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    Active Filters ({activeFilters.length})
                </Typography>
                {activeFilters.length > 0 && (
                    <Button 
                        size="small" 
                        onClick={onClearAll}
                        sx={{ textTransform: 'none', fontSize: '0.75rem' }}
                    >
                        Clear all
                    </Button>
                )}
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {activeFilters.map((filter) => (
                    <Chip
                        key={filter.key}
                        label={`${filter.label}: ${filter.value}`}
                        size="small"
                        onDelete={() => onRemoveFilter(filter.key)}
                        deleteIcon={<CloseIcon fontSize="small" />}
                        sx={{ 
                            bgcolor: 'white',
                            border: '1px solid #ddd',
                            '& .MuiChip-deleteIcon': {
                                fontSize: '1rem',
                                color: '#666'
                            }
                        }}
                    />
                ))}
            </Box>
        </Box>
    );
};

// ------------------ Main Component ------------------
const MemberDetailsPage = () => {
    const dispatch = useDispatch();
    const { members = [], loading, error, successMessage } = useSelector((state) => state.members || {});
    const [anchorEl, setAnchorEl] = useState(null);
    const [actionMenu, setActionMenu] = useState({ anchor: null, member: null });
    const [statusDialog, setStatusDialog] = useState({ open: false, member: null });
    const openMenu = Boolean(anchorEl);

    const navigate = useNavigate();

    const handleDownloadClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleMenuClose = () => setAnchorEl(null);
    const handleAddMember = () => navigate('/addmember');

    // Search + pagination
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // View modal
    const [selectedMember, setSelectedMember] = useState(null);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);

    // Edit modal
    const [editMember, setEditMember] = useState(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);

    // Delete confirmation
    const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

    // Filter dialog state
    const [filterDialogOpen, setFilterDialogOpen] = useState(false);

    const [filters, setFilters] = useState({
        name: "",
        membershipNumber: "",
        phone: "",
        email: "",
        fatherName: "",
        introducedBy: "",
        city: "",
        state: "",
        pincode: "",
        occupation: "",
        qualification: "",
        caste: "",
        religion: "",
        gender: "",
        status: "",
        minAge: "",
        maxAge: "",
    });

    // When component loads, fetch members
    useEffect(() => {
        dispatch(fetchAllMembers());
    }, [dispatch]);

    // Clear notifications
    useEffect(() => {
        if (successMessage) setTimeout(() => dispatch(clearSuccessMessage()), 1500);
        if (error) setTimeout(() => dispatch(clearError()), 1500);
    }, [successMessage, error, dispatch]);

    // Helpers for filters
    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
        setPage(0);
    };

    const clearAllFilters = () => {
        setFilters({
            name: "",
            membershipNumber: "",
            phone: "",
            email: "",
            fatherName: "",
            introducedBy: "",
            city: "",
            state: "",
            pincode: "",
            occupation: "",
            qualification: "",
            caste: "",
            religion: "",
            gender: "",
            status: "",
            minAge: "",
            maxAge: "",
        });
        setPage(0);
    };

    const filteredMembers = useMemo(() => {
        const q = (query || "").toString().trim().toLowerCase();

        const f = Object.fromEntries(
            Object.entries(filters).map(([k, v]) => [k, (v || "").toString().trim().toLowerCase()])
        );

        return members.filter((m) => {
            // 🔍 GLOBAL SEARCH
            const matchesQuery = !q || [
                getValueByPath(m, "personalDetails.nameOfMember"),
                getValueByPath(m, "personalDetails.membershipNumber"),
                getValueByPath(m, "personalDetails.phoneNo1"),
                getValueByPath(m, "personalDetails.emailId1"),
                getValueByPath(m, "personalDetails.phoneNo2"),
                getValueByPath(m, "nomineeDetails.introduceBy"),
                getValueByPath(m, "personalDetails.nameOfFather")
            ].some(val => (val || "").toString().toLowerCase().includes(q));

            if (!matchesQuery) return false;

            // 🎯 AGE FILTER
            const age = getValueByPath(m, "personalDetails.ageInYears");

            if (f.minAge && age < parseInt(f.minAge)) return false;
            if (f.maxAge && age > parseInt(f.maxAge)) return false;

            // Generic matching function
            const match = (filterValue, path) => {
                if (!filterValue) return true;
                const val = getValueByPath(m, path);
                return (val || "").toString().toLowerCase().includes(filterValue);
            };

            return (
                match(f.name, "personalDetails.nameOfMember") &&
                match(f.membershipNumber, "personalDetails.membershipNumber") &&
                match(f.phone, "personalDetails.phoneNo1") &&
                match(f.email, "personalDetails.emailId1") &&
                match(f.fatherName, "personalDetails.nameOfFather") &&
                match(f.introducedBy, "nomineeDetails.introduceBy") &&
                match(f.city, "addressDetails.currentResidentalAddress.city") &&
                match(f.state, "addressDetails.currentResidentalAddress.state") &&
                match(f.pincode, "addressDetails.currentResidentalAddress.pincode") &&
                match(f.occupation, "professionalDetails.occupation") &&
                match(f.qualification, "professionalDetails.qualification") &&
                match(f.caste, "personalDetails.caste") &&
                match(f.religion, "personalDetails.religion") &&
                match(f.gender, "personalDetails.gender") &&
                (!f.status || (getValueByPath(m, "status") || "").toString().toLowerCase() === f.status)
            );
        });
    }, [members, query, filters]);

    // Pagination slice
    const paginatedMembers = useMemo(() => {
        const start = page * rowsPerPage;
        return filteredMembers.slice(start, start + rowsPerPage);
    }, [page, rowsPerPage, filteredMembers]);

    // Actions
    const handleView = (member) => {
        setSelectedMember(member);
        setViewDialogOpen(true);
    };

    const handleEdit = (member) => {
        setEditMember(member);
        setEditDialogOpen(true);
    };

    const handleDelete = () => {
        if (deleteConfirm.id) dispatch(deleteMember(deleteConfirm.id));
        setDeleteConfirm({ open: false, id: null });
    };

    // Status dialog handlers
    const handleMarkActive = () => {
        if (statusDialog.member && statusDialog.member._id) {
            dispatch(updateMemberStatus({
                id: statusDialog.member._id,
                status: "Active"
            }));
        }
        setStatusDialog({ open: false, member: null });
    };

    const handleMarkInactive = () => {
        if (statusDialog.member && statusDialog.member._id) {
            dispatch(updateMemberStatus({
                id: statusDialog.member._id,
                status: "Inactive"
            }));
        }
        setStatusDialog({ open: false, member: null });
    };

    return (
        <Box p={{ xs: 1.5, sm: 2.5 }}>
            <Paper elevation={0} sx={{ p: 2, borderRadius: 2, background: 'transparent' }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>Member Details</Typography>
                        <Typography variant="body2" color="text.secondary">Manage society members — minimal, clean & responsive.</Typography>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                        <TextField
                            placeholder="Search by name, member no, phone or email"
                            size="small"
                            value={query}
                            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
                            sx={{ width: { xs: 220, sm: 360 }, background: '#fff', borderRadius: 1 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                )
                            }}
                        />

                        <Tooltip title="Filters">
                            <IconButton onClick={() => setFilterDialogOpen(true)} sx={{ bgcolor: "#fff" }}>
                                <FilterListIcon />
                            </IconButton>
                        </Tooltip>

                        <Button
                            variant="outlined"
                            startIcon={<DownloadIcon />}
                            onClick={handleDownloadClick}
                            disabled={loading || filteredMembers.length === 0}
                            sx={{ whiteSpace: 'nowrap', minWidth: '40px' }}
                        >
                            Export
                        </Button>

                        <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
                            <MenuItem onClick={() => { generateMembersListPDF(filteredMembers); handleMenuClose(); }}>
                                <FileDownloadDoneIcon sx={{ mr: 1 }} /> Download PDF
                            </MenuItem>
                            <MenuItem onClick={() => { generateMembersExcel(filteredMembers); handleMenuClose(); }}>
                                <FileDownloadDoneIcon sx={{ mr: 1 }} /> Download Excel
                            </MenuItem>
                        </Menu>

                        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddMember} sx={{ ml: 1 }}>
                            Add Member
                        </Button>
                    </Stack>
                </Stack>

                <Paper elevation={1} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <TableContainer sx={{ maxHeight: 520, background: '#fafafa' }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow sx={{ background: '#fff' }}>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 60 }}>S.No</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 120 }}>Member No</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 200 }}>Member Name</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 180 }}>Father Name</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 160 }}>Mobile No</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 180 }}>Email</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 160 }}>Introduced By</TableCell>
                                    <TableCell sx={{ fontWeight: 700, minWidth: 140, textAlign: 'center' }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {paginatedMembers.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9} sx={{ py: 6 }}>
                                            <Box textAlign="center">
                                                <Typography variant="h6" color="text.secondary">No members found</Typography>
                                                <Typography variant="body2" color="text.secondary">Try adjusting your search or add a new member.</Typography>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                )}

                                {paginatedMembers.map((m, index) => (
                                    <TableRow key={m._id} hover sx={{ '&:hover': { background: '#fff' } }}>
                                        {/* S.No */}
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>

                                        {/* Member No */}
                                        <TableCell>
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                {getValueByPath(m, "personalDetails.membershipNumber") || "—"}
                                            </Typography>
                                        </TableCell>

                                        {/* Member Name with Avatar */}
                                        <TableCell>
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <Avatar
                                                    src={getValueByPath(m, "documents.passportSize") || ""}
                                                    alt={formatMemberName(m)}
                                                    sx={{ width: 36, height: 36 }}
                                                />
                                                <Box>
                                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                        {formatMemberName(m)}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {getValueByPath(m, "professionalDetails.occupation") || ""}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </TableCell>

                                        {/* Father Name */}
                                        <TableCell>
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                {formatFatherName(m)}
                                            </Typography>
                                        </TableCell>

                                        {/* Mobile No */}
                                        <TableCell>
                                            <Typography variant="body2">
                                                {getValueByPath(m, "personalDetails.phoneNo1") || "—"}
                                            </Typography>
                                        </TableCell>

                                        {/* Email */}
                                        <TableCell>
                                            <Typography variant="body2">
                                                {getValueByPath(m, "personalDetails.emailId1") || "—"}
                                            </Typography>
                                        </TableCell>

                                        {/* Introduced By */}
                                        <TableCell>
                                            <Typography variant="body2">
                                                {getValueByPath(m, "nomineeDetails.introduceBy") || "—"}
                                            </Typography>
                                        </TableCell>

                                        {/* Actions */}
                                        <TableCell
                                            align="center"
                                            sx={{
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center",
                                                gap: 0.5,
                                                flexWrap: "nowrap"
                                            }}
                                        >
                                            <Tooltip title="View">
                                                <IconButton color="primary" onClick={() => handleView(m)}>
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Edit">
                                                <IconButton color="secondary" onClick={() => handleEdit(m)}>
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Delete">
                                                <IconButton color="error" onClick={() => setDeleteConfirm({ open: true, id: m._id })}>
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="More">
                                                <IconButton onClick={() => setStatusDialog({ open: true, member: m })}>
                                                    <MoreVertIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                        <TablePagination
                            component="div"
                            count={filteredMembers.length}
                            page={page}
                            onPageChange={(e, newPage) => setPage(newPage)}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                            labelRowsPerPage="Rows"
                            sx={{ '.MuiTablePagination-toolbar': { minHeight: 40 } }}
                        />
                    </Box>
                </Paper>
            </Paper>

            {/* VIEW DIALOG */}
            <MemberView open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} member={selectedMember} />

            {/* EDIT DIALOG */}
            <MemberEditPage open={editDialogOpen} member={editMember} onClose={() => setEditDialogOpen(false)} />

            {/* DELETE DIALOG */}
            <Dialog open={deleteConfirm.open} onClose={() => setDeleteConfirm({ open: false, id: null })}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this member?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirm({ open: false, id: null })}>
                        Cancel
                    </Button>
                    <Button color="error" variant="contained" onClick={handleDelete}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

            {/* STATUS CHANGE DIALOG */}
            <Dialog
                open={statusDialog.open}
                onClose={() => setStatusDialog({ open: false, member: null })}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 700, textAlign: "center" }}>
                    Change Status
                </DialogTitle>

                <DialogContent sx={{ py: 3 }}>
                    <Stack spacing={2}>
                        <Button
                            variant="contained"
                            color="success"
                            startIcon={<CheckCircleOutline />}
                            sx={{ py: 1.5, fontSize: "16px", fontWeight: "bold" }}
                            onClick={handleMarkActive}
                        >
                            Mark as Active
                        </Button>

                        <Button
                            variant="contained"
                            color="error"
                            startIcon={<BlockIcon />}
                            sx={{ py: 1.5, fontSize: "16px", fontWeight: "bold" }}
                            onClick={handleMarkInactive}
                        >
                            Mark as Inactive
                        </Button>
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setStatusDialog({ open: false, member: null })}>
                        Cancel
                    </Button>
                </DialogActions>
            </Dialog>

            {/* AMAZON-STYLE FILTER DIALOG */}
            <Dialog
                open={filterDialogOpen}
                onClose={() => setFilterDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                {/* HEADER */}
                <DialogTitle sx={{ 
                    p: 2.5, 
                    borderBottom: '1px solid #e0e0e0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <TuneIcon fontSize="small" />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Filter Members
                        </Typography>
                    </Box>
                    <IconButton 
                        size="small" 
                        onClick={() => setFilterDialogOpen(false)}
                        sx={{ p: 0.5 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                {/* ACTIVE FILTERS DISPLAY */}
                <DialogContent sx={{ p: 0, flex: 1, overflow: 'hidden' }}>
                    <Box sx={{ p: 2.5, pb: 0 }}>
                        <ActiveFiltersDisplay 
                            filters={filters}
                            onRemoveFilter={(filterKey) => {
                                if (filterKey === 'ageRange') {
                                    // Clear both min and max age
                                    handleFilterChange('minAge', '');
                                    handleFilterChange('maxAge', '');
                                } else {
                                    handleFilterChange(filterKey, '');
                                }
                            }}
                            onClearAll={clearAllFilters}
                        />
                    </Box>

                    {/* FILTER ACCORDIONS - AMAZON STYLE */}
                    <Box sx={{ 
                        p: 2.5, 
                        overflow: 'auto',
                        height: 'calc(100% - 100px)'
                    }}>
                        {/* PERSONAL DETAILS ACCORDION */}
                        <Accordion 
                            defaultExpanded
                            elevation={0}
                            sx={{ 
                                mb: 2,
                                border: '1px solid #e0e0e0',
                                borderRadius: 1,
                                '&:before': { display: 'none' }
                            }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{
                                    bgcolor: '#fafafa',
                                    borderBottom: '1px solid #e0e0e0',
                                    minHeight: 48,
                                    '&.Mui-expanded': { minHeight: 48 }
                                }}
                            >
                                <Typography sx={{ fontWeight: 600 }}>Personal Details</Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ pt: 2 }}>
                                <Grid container spacing={2}>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Member Name"
                                            size="small"
                                            fullWidth
                                            value={filters.name}
                                            onChange={(e) => handleFilterChange("name", e.target.value)}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <SearchIcon fontSize="small" />
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Membership No"
                                            size="small"
                                            fullWidth
                                            value={filters.membershipNumber}
                                            onChange={(e) => handleFilterChange("membershipNumber", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Phone Number"
                                            size="small"
                                            fullWidth
                                            value={filters.phone}
                                            onChange={(e) => handleFilterChange("phone", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Email"
                                            size="small"
                                            fullWidth
                                            value={filters.email}
                                            onChange={(e) => handleFilterChange("email", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Father's Name"
                                            size="small"
                                            fullWidth
                                            value={filters.fatherName}
                                            onChange={(e) => handleFilterChange("fatherName", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Introduced By"
                                            size="small"
                                            fullWidth
                                            value={filters.introducedBy}
                                            onChange={(e) => handleFilterChange("introducedBy", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Gender"
                                            size="small"
                                            fullWidth
                                            select
                                            value={filters.gender}
                                            onChange={(e) => handleFilterChange("gender", e.target.value)}
                                            SelectProps={{ native: true }}
                                        >
                                            <option value=""></option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </TextField>
                                    </Grid>
                                    {/* <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Status"
                                            size="small"
                                            fullWidth
                                            select
                                            value={filters.status}
                                            onChange={(e) => handleFilterChange("status", e.target.value)}
                                            SelectProps={{ native: true }}
                                        >
                                            <option value=""></option>
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </TextField>
                                    </Grid> */}
                                </Grid>
                            </AccordionDetails>
                        </Accordion>

                        {/* AGE RANGE ACCORDION */}
                        <Accordion 
                            elevation={0}
                            sx={{ 
                                mb: 2,
                                border: '1px solid #e0e0e0',
                                borderRadius: 1,
                                '&:before': { display: 'none' }
                            }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{
                                    bgcolor: '#fafafa',
                                    borderBottom: '1px solid #e0e0e0',
                                    minHeight: 48,
                                    '&.Mui-expanded': { minHeight: 48 }
                                }}
                            >
                                <Typography sx={{ fontWeight: 600 }}>Age Range</Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ pt: 2 }}>
                                <Grid container spacing={2}>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Minimum Age"
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={filters.minAge}
                                            onChange={(e) => handleFilterChange("minAge", e.target.value)}
                                            InputProps={{
                                                endAdornment: <InputAdornment position="end">years</InputAdornment>,
                                            }}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Maximum Age"
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={filters.maxAge}
                                            onChange={(e) => handleFilterChange("maxAge", e.target.value)}
                                            InputProps={{
                                                endAdornment: <InputAdornment position="end">years</InputAdornment>,
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>

                        {/* ADDRESS DETAILS ACCORDION */}
                        <Accordion 
                            elevation={0}
                            sx={{ 
                                mb: 2,
                                border: '1px solid #e0e0e0',
                                borderRadius: 1,
                                '&:before': { display: 'none' }
                            }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{
                                    bgcolor: '#fafafa',
                                    borderBottom: '1px solid #e0e0e0',
                                    minHeight: 48,
                                    '&.Mui-expanded': { minHeight: 48 }
                                }}
                            >
                                <Typography sx={{ fontWeight: 600 }}>Address Details</Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ pt: 2 }}>
                                <Grid container spacing={2}>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="City"
                                            size="small"
                                            fullWidth
                                            value={filters.city}
                                            onChange={(e) => handleFilterChange("city", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="State"
                                            size="small"
                                            fullWidth
                                            value={filters.state}
                                            onChange={(e) => handleFilterChange("state", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Pincode"
                                            size="small"
                                            fullWidth
                                            value={filters.pincode}
                                            onChange={(e) => handleFilterChange("pincode", e.target.value)}
                                        />
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>

                        {/* PROFESSIONAL DETAILS ACCORDION */}
                        <Accordion 
                            elevation={0}
                            sx={{ 
                                mb: 2,
                                border: '1px solid #e0e0e0',
                                borderRadius: 1,
                                '&:before': { display: 'none' }
                            }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{
                                    bgcolor: '#fafafa',
                                    borderBottom: '1px solid #e0e0e0',
                                    minHeight: 48,
                                    '&.Mui-expanded': { minHeight: 48 }
                                }}
                            >
                                <Typography sx={{ fontWeight: 600 }}>Professional Details</Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ pt: 2 }}>
                                <Grid container spacing={2}>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Occupation"
                                            size="small"
                                            fullWidth
                                            value={filters.occupation}
                                            onChange={(e) => handleFilterChange("occupation", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Qualification"
                                            size="small"
                                            fullWidth
                                            value={filters.qualification}
                                            onChange={(e) => handleFilterChange("qualification", e.target.value)}
                                        />
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>

                        {/* OTHER DETAILS ACCORDION */}
                        <Accordion 
                            elevation={0}
                            sx={{ 
                                border: '1px solid #e0e0e0',
                                borderRadius: 1,
                                '&:before': { display: 'none' }
                            }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{
                                    bgcolor: '#fafafa',
                                    borderBottom: '1px solid #e0e0e0',
                                    minHeight: 48,
                                    '&.Mui-expanded': { minHeight: 48 }
                                }}
                            >
                                <Typography sx={{ fontWeight: 600 }}>Other Details</Typography>
                            </AccordionSummary>
                            <AccordionDetails sx={{ pt: 2 }}>
                                <Grid container spacing={2}>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Caste"
                                            size="small"
                                            fullWidth
                                            value={filters.caste}
                                            onChange={(e) => handleFilterChange("caste", e.target.value)}
                                        />
                                    </Grid>
                                    <Grid size={{xs:12, sm:6}}>
                                        <TextField
                                            label="Religion"
                                            size="small"
                                            fullWidth
                                            value={filters.religion}
                                            onChange={(e) => handleFilterChange("religion", e.target.value)}
                                        />
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    </Box>
                </DialogContent>

                {/* FOOTER */}
                <DialogActions sx={{ 
                    p: 2, 
                    borderTop: '1px solid #e0e0e0',
                    bgcolor: '#fafafa'
                }}>
                    <Button 
                        onClick={clearAllFilters}
                        sx={{ 
                            mr: 'auto',
                            textTransform: 'none',
                            color: 'text.secondary'
                        }}
                    >
                        Reset all
                    </Button>
                    <Button 
                        onClick={() => setFilterDialogOpen(false)}
                        sx={{ 
                            textTransform: 'none',
                            color: 'text.secondary'
                        }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        variant="contained" 
                        onClick={() => setFilterDialogOpen(false)}
                        sx={{ 
                            textTransform: 'none',
                            bgcolor: '#1976d2',
                            '&:hover': { bgcolor: '#1565c0' }
                        }}
                    >
                        Apply Filters
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default MemberDetailsPage;