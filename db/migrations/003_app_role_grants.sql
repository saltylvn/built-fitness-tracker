-- The app connects as built_app: it can read and write rows, but can't change tables,
-- drop anything, or create roles. (scripts/setup-role.mjs creates the role and sets its password.)
grant usage on schema public to built_app;
grant select, insert, update, delete on all tables in schema public to built_app;
revoke select, insert, update, delete on schema_migrations from built_app;
alter default privileges in schema public grant select, insert, update, delete on tables to built_app;
