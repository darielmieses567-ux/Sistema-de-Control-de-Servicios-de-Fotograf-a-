IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE TABLE [Clientes] (
        [Id] int NOT NULL IDENTITY,
        [Nombre] nvarchar(100) NOT NULL,
        [Apellido] nvarchar(100) NOT NULL,
        [Telefono] nvarchar(20) NULL,
        [Correo] nvarchar(150) NULL,
        CONSTRAINT [PK_Clientes] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE TABLE [Fotografos] (
        [Id] int NOT NULL IDENTITY,
        [Nombre] nvarchar(100) NOT NULL,
        [Apellido] nvarchar(100) NOT NULL,
        [Especialidad] nvarchar(100) NULL,
        [Telefono] nvarchar(20) NULL,
        CONSTRAINT [PK_Fotografos] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE TABLE [Paquetes] (
        [Id] int NOT NULL IDENTITY,
        [Nombre] nvarchar(100) NOT NULL,
        [Descripcion] nvarchar(300) NULL,
        [Precio] decimal(18,2) NOT NULL,
        [CantidadFotos] int NOT NULL,
        CONSTRAINT [PK_Paquetes] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE TABLE [Sesiones] (
        [Id] int NOT NULL IDENTITY,
        [FechaSesion] datetime2 NOT NULL,
        [Lugar] nvarchar(200) NULL,
        [Estado] nvarchar(50) NOT NULL,
        [MontoPagado] decimal(18,2) NOT NULL,
        [FechaEntrega] datetime2 NULL,
        [Entregado] bit NOT NULL,
        [ClienteId] int NOT NULL,
        [FotografoId] int NOT NULL,
        [PaqueteId] int NOT NULL,
        CONSTRAINT [PK_Sesiones] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Sesiones_Clientes_ClienteId] FOREIGN KEY ([ClienteId]) REFERENCES [Clientes] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_Sesiones_Fotografos_FotografoId] FOREIGN KEY ([FotografoId]) REFERENCES [Fotografos] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_Sesiones_Paquetes_PaqueteId] FOREIGN KEY ([PaqueteId]) REFERENCES [Paquetes] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE INDEX [IX_Sesiones_ClienteId] ON [Sesiones] ([ClienteId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE INDEX [IX_Sesiones_FotografoId] ON [Sesiones] ([FotografoId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    CREATE INDEX [IX_Sesiones_PaqueteId] ON [Sesiones] ([PaqueteId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261112235159_InicialFotografia'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261112235159_InicialFotografia', N'10.0.13');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261113031606_AgregarPagosYReglasNegocio'
)
BEGIN
    ALTER TABLE [Sesiones] ADD [DuracionMinutos] int NOT NULL DEFAULT 0;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261113031606_AgregarPagosYReglasNegocio'
)
BEGIN
    ALTER TABLE [Sesiones] ADD [FechaEstimadaEntrega] datetime2 NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261113031606_AgregarPagosYReglasNegocio'
)
BEGIN
    ALTER TABLE [Sesiones] ADD [PrecioAcordado] decimal(18,2) NOT NULL DEFAULT 0.0;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261113031606_AgregarPagosYReglasNegocio'
)
BEGIN
    CREATE TABLE [Pagos] (
        [Id] int NOT NULL IDENTITY,
        [SesionId] int NOT NULL,
        [FechaPago] datetime2 NOT NULL,
        [Monto] decimal(18,2) NOT NULL,
        [MetodoPago] nvarchar(50) NOT NULL,
        [Observacion] nvarchar(200) NULL,
        CONSTRAINT [PK_Pagos] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Pagos_Sesiones_SesionId] FOREIGN KEY ([SesionId]) REFERENCES [Sesiones] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261113031606_AgregarPagosYReglasNegocio'
)
BEGIN
    CREATE INDEX [IX_Pagos_SesionId] ON [Pagos] ([SesionId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261113031606_AgregarPagosYReglasNegocio'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261113031606_AgregarPagosYReglasNegocio', N'10.0.13');
END;

COMMIT;
GO

