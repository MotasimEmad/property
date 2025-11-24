

enum Application_Management{
    ADMIN = 'AAD',
    DEVELOPER_ADMIN = 'DAD',
}

enum Customer_Support{
    ADMIN = 'CAD',
    AGENT = 'CAG'
}

enum Business_Owner{
    BUSINESS_MOTORS = 'BMO',
    BUSINESS_JOBS = 'BJO',
    BUSINESS_PROPERTIES = 'BPR'
}
enum Business_Motors{
    ADMIN = 'MAD',
    TRUE_CHECK_ADMIN = 'MTA',
    SELLER = 'MSR',
}

enum Business_Jobs{
    ADMIN = 'JAD',
    TRUE_CHECK_ADMIN = 'JTA',
    RECRUITER = 'JRE',
}

enum Business_Properties{
    ADMIN = 'PAD',
    TRUE_CHECK_ADMIN = 'PTA',
    AGENT = 'PAG',
}

export const Role = {
    Business_Owner,
    Application_Management,
    Customer_Support,
    Business_Motors,
    Business_Jobs,
    Business_Properties
}