
enum Business_Support{
    CREATE = 'CR',
    UPDATE = 'UP',
    DELETE = 'DE',
    VIEW = 'VI',
    PUBLISH = 'PB',
}
enum Application_Developer_Admin{
    VIEW = 'DVI',
    UPDATE = 'DUP',
    MIGRATE = 'DMI',
    DELETE = 'DDE'
}

export const Permission = {
    Business_Support,
    Application_Developer_Admin,
}
