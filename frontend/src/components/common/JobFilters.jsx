import React from 'react';

export function openJobs(jobs) {
  return jobs.filter(job => (!job.status || job.status === 'ACTIVE') &&
    (!job.deadline || Date.parse(job.deadline) >= Date.now()))
    .sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function JobTypes(props) {
  return <select aria-label="Job type" {...props}>
    <option value="">All job types</option>
    <option value="FULL_TIME">Full-time</option>
    <option value="PART_TIME">Part-time</option>
    <option value="CONTRACT">Contract</option>
    <option value="REMOTE">Remote</option>
  </select>;
}
