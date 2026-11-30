
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProjects } from '../../../features/projectSlice';

import ProjectIncomes from '../ProjectIncomes';

const FinanceDashboard = () => {
    const dispatch = useDispatch();

    const projects = useSelector(
        (state) => state.project.projects
    );

    const [selectedProjectId, setSelectedProjectId] = useState('');

    useEffect(() => {
        dispatch(getProjects());
    }, [dispatch]);

    // Select the first project after projects are loaded
    useEffect(() => {
        if (projects?.length > 0) {
            const exists = projects.some(
                (project) => String(project.id) === String(selectedProjectId)
            );

            if (!exists) {
                setSelectedProjectId(String(projects[0].id));
            }
        } else {
            setSelectedProjectId('');
        }
    }, [projects, selectedProjectId]);

    const selectedProject = projects?.find(
        (project) => String(project.id) === String(selectedProjectId)
    );

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleDateString('en-IN')
            : '-';
    };

    return (
        <div className="container-fluid py-4">

            <h3 className="fw-bold mb-4">Finance Dashboard</h3>

            {/* Project Selection */}
            <div className="card shadow-sm border-0 mb-4">
                <div className="card-body">

                    <label className="form-label fw-bold">
                        Select Project
                    </label>

                    <select
                        className="form-select"
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                    >
                        <option value="">Select Project</option>

                        {projects?.map((project) => (
                            <option key={project.id} value={project.id}>
                                {project.project_name}
                            </option>
                        ))}
                    </select>

                </div>
            </div>

            {selectedProject && (
                <>
                    {/* Project Details */}
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-body">

                            <h5 className="fw-bold mb-3">
                                {selectedProject.project_name}
                            </h5>

                            <div className="row">

                                <div className="col-md-6">
                                    <p>
                                        <strong>Project ID:</strong> {selectedProject.id}
                                    </p>

                                    <p>
                                        <strong>Location:</strong> {selectedProject.location || '-'}
                                    </p>
                                </div>

                                <div className="col-md-6">
                                    <p>
                                        <strong>Start Date:</strong>{' '}
                                        {formatDate(selectedProject.start_date)}
                                    </p>

                                    <p>
                                        <strong>Expected End:</strong>{' '}
                                        {formatDate(selectedProject.expected_end_date)}
                                    </p>

                                    <p>
                                        <strong>Actual End:</strong>{' '}
                                        {formatDate(selectedProject.actual_end_date)}
                                    </p>
                                </div>

                            </div>

                            <hr />

                            <h6 className="fw-bold mb-3">
                                Financial Summary
                            </h6>

                            <div className="row">

                                <div className="col-md-3 mb-3">
                                    <div className="p-3 bg-light rounded">
                                        <small>Total Amount</small>
                                        <h5 className="fw-bold">
                                            ₹{formatAmount(selectedProject.total_amount)}
                                        </h5>
                                    </div>
                                </div>

                                <div className="col-md-3 mb-3">
                                    <div className="p-3 bg-success bg-opacity-10 rounded">
                                        <small>Total Income</small>
                                        <h5 className="fw-bold text-success">
                                            ₹{formatAmount(selectedProject.total_income)}
                                        </h5>
                                    </div>
                                </div>

                                <div className="col-md-3 mb-3">
                                    <div className="p-3 bg-danger bg-opacity-10 rounded">
                                        <small>Total Expense</small>
                                        <h5 className="fw-bold text-danger">
                                            ₹{formatAmount(selectedProject.total_expense)}
                                        </h5>
                                    </div>
                                </div>

                                <div className="col-md-3 mb-3">
                                    <div className="p-3 bg-primary bg-opacity-10 rounded">
                                        <small>Balance Amount</small>
                                        <h5 className="fw-bold text-primary">
                                            ₹{formatAmount(selectedProject.balance_amount)}
                                        </h5>
                                    </div>
                                </div>

                            </div>

                        </div>
                    </div>

                    {/* Income List: only one project mounted at a time */}
                    <div className="card shadow-sm border-0">
                        <div className="card-body">

                            <h5 className="fw-bold mb-3">
                                <i className="fas fa-arrow-down text-success me-2"></i>
                                Project Incomes
                            </h5>

                            <ProjectIncomes
                                key={selectedProject.id}
                                projectId={selectedProject.id}
                            />

                        </div>
                    </div>
                </>
            )}

            {!projects?.length && (
                <div className="alert alert-info">
                    No projects available.
                </div>
            )}

        </div>
    );
};

export default FinanceDashboard;
