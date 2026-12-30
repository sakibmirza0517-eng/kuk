
export type ResourceType = "notes" | "syllabus" | "pyqs";

export type SemesterId = `sem${number}`;

export interface SubjectResource {
  id: string;
  name: string;
  code: string;
  semester: SemesterId;
  semesterName: string;
  branch: string;
  year: string;
  links: {
    notes: string;
    syllabus: string;
    pyqs: string;
  };
}

export interface SearchResource {
  id: string;
  title: string;
  type: ResourceType;
  typeLabel: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  semester: SemesterId;
  semesterName: string;
  branch: string;
  year: string;
  url: string;
}

// Original subject data and Google Drive links
// Existing resources are preserved.

export const subjectsData: Record<
  SemesterId,
  SubjectResource[]
> = {
  sem1: [
    {
      id: "english",
      name: "English",
      code: "ENG101",
      semester: "sem1",
      semesterName: "Semester 1",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1Wbe1lwulzcD-lD1izqkZ24RrLulsgYeV",
        syllabus:
          "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs:
          "https://drive.google.com/drive/folders/1q-4SRtcJ1-Ty0LUae_JLcbzIMhlVyuVd",
      },
    },
    {
      id: "math1",
      name: "Math-1",
      code: "MAS101",
      semester: "sem1",
      semesterName: "Semester 1",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1xjRIU_iT0Decq5a9S2vSc9hEiRl2Ck8B",
        syllabus:
          "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs:
          "https://drive.google.com/drive/folders/1Qd7i4-xDx_UYxthzzjm1_A4CQ11OnW2S",
      },
    },
    {
      id: "pps",
      name: "PPS",
      code: "CSE101",
      semester: "sem1",
      semesterName: "Semester 1",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1lLK3sfUHxdBahSZzJSg3SvdP9zBxGEIN",
        syllabus:
          "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs:
          "https://drive.google.com/drive/folders/10f_HKBxWWWTTyu8gfHfubs8XUXCekVP9",
      },
    },
    {
      id: "sp",
      name: "SP",
      code: "SP101",
      semester: "sem1",
      semesterName: "Semester 1",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1X210lKdabFc0t1HIQtbOv6ob1FHq-dOa",
        syllabus:
          "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs:
          "https://drive.google.com/drive/folders/1PkaYKaigaZGj5dFW_H2BDLR2r5Z2Ldby",
      },
    },
    {
      id: "uhv",
      name: "UHV",
      code: "HUM101",
      semester: "sem1",
      semesterName: "Semester 1",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1s6Z88O34SlQChMC0sLp37rrWuYMVtR6L",
        syllabus:
          "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs:
          "https://drive.google.com/drive/folders/1A3IRocm5vyqhUsZQbuR1pP_NEuoxSKHR",
      },
    },
  ],

  sem2: [
    {
      id: "beee",
      name: "BEEE",
      code: "BEE101",
      semester: "sem2",
      semesterName: "Semester 2",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1Kly87zCI3sxywxT7JPN1Su1G6e6iXhfl",
        syllabus:
          "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs:
          "https://drive.google.com/drive/folders/184fALIzMKKVHL_K04hYuDPh8PQX0CCpM",
      },
    },
    {
      id: "biology",
      name: "Biology",
      code: "BIO101",
      semester: "sem2",
      semesterName: "Semester 2",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/16thyRRpKSbbR-DXa_zWACg33NCpORTez",
        syllabus:
          "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs:
          "https://drive.google.com/drive/folders/1oX2yk__MeeHqqE9XK5c8l7pRjZwe8-gq",
      },
    },
    {
      id: "chemistry",
      name: "Chemistry",
      code: "CHE101",
      semester: "sem2",
      semesterName: "Semester 2",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1vICRbS04j1fv6W75oLGULDLcSQF40FSK",
        syllabus:
          "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs:
          "https://drive.google.com/drive/folders/10__FtaeVh68eFekHy90AM09q8sv_pkkJ",
      },
    },
    {
      id: "egd",
      name: "EGD",
      code: "MEC101",
      semester: "sem2",
      semesterName: "Semester 2",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1pDIVQn14NXMPJ5YSONGJuBvb4U97yx1o",
        syllabus:
          "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs:
          "https://drive.google.com/drive/folders/14KZj_y4cd_VI0qRQKxZN13EtjrDBsDKh",
      },
    },
    {
      id: "math2",
      name: "Math-2",
      code: "MAS201",
      semester: "sem2",
      semesterName: "Semester 2",
      branch: "CSE",
      year: "First Year",
      links: {
        notes:
          "https://drive.google.com/drive/folders/1WsE71XPQgBgkkWUrrwmbE3fXay_ANrJF",
        syllabus:
          "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs:
          "https://drive.google.com/drive/folders/1TxRZdPm-59yn4b16Yxel8FiRMiEa71Ph",
      },
    },
  ],
};

// Convert all subject links into individual searchable resources
export const allResources: SearchResource[] = Object.values(
  subjectsData
).flatMap((subjects) =>
  subjects.flatMap((subject) => [
    {
      id: `${subject.id}-notes`,
      title: `${subject.name} Handwritten Notes`,
      type: "notes" as const,
      typeLabel: "Handwritten Notes",
      subjectId: subject.id,
      subjectName: subject.name,
      subjectCode: subject.code,
      semester: subject.semester,
      semesterName: subject.semesterName,
      branch: subject.branch,
      year: subject.year,
      url: subject.links.notes,
    },
    {
      id: `${subject.id}-syllabus`,
      title: `${subject.name} Syllabus`,
      type: "syllabus" as const,
      typeLabel: "Syllabus",
      subjectId: subject.id,
      subjectName: subject.name,
      subjectCode: subject.code,
      semester: subject.semester,
      semesterName: subject.semesterName,
      branch: subject.branch,
      year: subject.year,
      url: subject.links.syllabus,
    },
    {
      id: `${subject.id}-pyqs`,
      title: `${subject.name} Previous Year Questions`,
      type: "pyqs" as const,
      typeLabel: "Previous Year Questions",
      subjectId: subject.id,
      subjectName: subject.name,
      subjectCode: subject.code,
      semester: subject.semester,
      semesterName: subject.semesterName,
      branch: subject.branch,
      year: subject.year,
      url: subject.links.pyqs,
    },
  ])
);

// Search helper for the Smart Search feature
export function searchResources(query: string): SearchResource[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return allResources;
  }

  return allResources.filter((resource) => {
    const searchableText = [
      resource.title,
      resource.typeLabel,
      resource.subjectName,
      resource.subjectCode,
      resource.semesterName,
      resource.branch,
      resource.year,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}
