const express = require('express');
const employeeModel = require('../../models/employee.model');
const verifyToken = require('../../lib/verifyToken');
const { logError } = require('../../utils/utils');

const router = express.Router();

router.use(verifyToken);

function buildEmployeeFilter(query) {
    const filter = {};

    if (query.search) {
        const searchTerm = String(query.search).trim();

        if (searchTerm) {
            filter.$or = [
                { employeeName: { $regex: searchTerm, $options: 'i' } },
                { email: { $regex: searchTerm, $options: 'i' } },
            ];
        }
    }

    if (query.department) {
        filter.department = String(query.department).trim();
    }

    if (query.status) {
        filter.status = String(query.status).trim();
    }

    return filter;
}

function parsePagination(query) {
    const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
    const limit = 5;

    return { page, limit, skip: (page - 1) * limit };
}

router.post('/getall', async (req, res) => {
    try {
        const filter = buildEmployeeFilter(req.body || {});
        const { page, limit, skip } = parsePagination(req.body || {});
        const sortBy = req.body.sortBy || 'createdAt';
        const sortOrder = req.body.sortOrder === 'asc' ? 1 : -1;

        const [totalRecords, employees] = await Promise.all([
            employeeModel.countDocuments(filter),
            employeeModel
                .find(filter)
                .sort({ [sortBy]: sortOrder })
                .skip(skip)
                .limit(limit),
        ]);

        return res.status(200).json({
            success: true,
            data: employees,
            pagination: {
                page,
                limit,
                totalRecords,
                totalPages: Math.ceil(totalRecords / limit),
            },
        });
    } catch (error) {
        await logError('employee/getall', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/filter', async (req, res) => {
    try {
        const payload = req.body || {};
        const filter = buildEmployeeFilter(payload);
        const { page, limit, skip } = parsePagination(payload);
        const sortBy = payload.sortBy || 'createdAt';
        const sortOrder = payload.sortOrder === 'asc' ? 1 : -1;

        const [totalRecords, employees] = await Promise.all([
            employeeModel.countDocuments(filter),
            employeeModel
                .find(filter)
                .sort({ [sortBy]: sortOrder })
                .skip(skip)
                .limit(limit),
        ]);

        const totalPages = Math.ceil(totalRecords / limit);

        return res.status(200).json({
            success: true,
            data: employees,
            pagination: {
                paginationType: 'page',
                page,
                limit,
                totalRecords,
                totalPages,
                hasPreviousPage: page > 1,
                hasNextPage: page < totalPages,
            },
            filters: {
                search: payload.search || '',
                department: payload.department || '',
                status: payload.status || '',
            },
        });
    } catch (error) {
        await logError('employee/filter', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});


router.get('/analytics', async (req, res) => {
    try {
        const [totalEmployees, activeEmployees, departmentWiseCount, monthlyJoinedEmployees, statusDistribution] = await Promise.all([
            employeeModel.countDocuments(),
            employeeModel.countDocuments({ status: 'Active' }),
            employeeModel.aggregate([
                { $group: { _id: '$department', count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
            ]),
            employeeModel.aggregate([
                {
                    $group: {
                        _id: {
                            year: { $year: '$joiningDate' },
                            month: { $month: '$joiningDate' },
                        },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } },
            ]),
            employeeModel.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
            ]),
        ]);

        const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const inactiveEmployees = totalEmployees - activeEmployees;

        const departmentChart = departmentWiseCount.map((item) => ({
            label: item._id || 'Unknown',
            value: item.count,
        }));

        const monthlyJoinedChart = monthlyJoinedEmployees.map((item) => ({
            label: `${monthLabels[(item._id.month || 1) - 1]} ${item._id.year}`,
            value: item.count,
            year: item._id.year,
            month: item._id.month,
        }));

        const statusDistributionChart = statusDistribution.map((item) => ({
            label: item._id || 'Unknown',
            value: item.count,
        }));

        return res.status(200).json({
            success: true,
            data: {
                cards: {
                    totalEmployees,
                    activeEmployees,
                    inactiveEmployees,
                },
                charts: {
                    departmentWiseCount: departmentChart,
                    monthlyJoinedEmployees: monthlyJoinedChart,
                    employeeStatusDistribution: statusDistributionChart,
                },
            },
        });
    } catch (error) {
        await logError('employee/analytics', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/addemployee', async (req, res) => {
    try {
        const { employeeName, email, department, designation, status, joiningDate } = req.body;

        if (!employeeName || !email || !department || !designation || !joiningDate) {
            return res.status(400).json({
                success: false,
                message: 'employeeName, email, department, designation, and joiningDate are required',
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const existingEmployee = await employeeModel.findOne({ email: normalizedEmail });

        if (existingEmployee) {
            return res.status(409).json({ success: false, message: 'Employee with this email already exists' });
        }

        const employee = await employeeModel.create({
            employeeName: String(employeeName).trim(),
            email: normalizedEmail,
            department: String(department).trim(),
            designation: String(designation).trim(),
            status: status || 'Active',
            joiningDate,
        });

        return res.status(201).json({ success: true, message: 'Employee created successfully', data: employee });
    } catch (error) {
        await logError('employee/create', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.put('/updateemployee/:id', async (req, res) => {
    try {
        const updatePayload = { ...req.body };

        if (updatePayload.email) {
            updatePayload.email = String(updatePayload.email).trim().toLowerCase();
        }

        if (updatePayload.employeeName) {
            updatePayload.employeeName = String(updatePayload.employeeName).trim();
        }

        if (updatePayload.department) {
            updatePayload.department = String(updatePayload.department).trim();
        }

        if (updatePayload.designation) {
            updatePayload.designation = String(updatePayload.designation).trim();
        }

        const employee = await employeeModel.findByIdAndUpdate(req.params.id, updatePayload, {
            new: true,
            runValidators: true,
        });

        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        return res.status(200).json({ success: true, message: 'Employee updated successfully', data: employee });
    } catch (error) {
        await logError('employee/update', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/deleteemployee/:id', async (req, res) => {
    try {
        const employee = await employeeModel.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        return res.status(200).json({ success: true, message: 'Employee deleted successfully' });
    } catch (error) {
        await logError('employee/delete', error.message, null);
        return res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;