-- Remove the retired Business Sector/TurkiUp data model.
-- Keep cm_employees and core management tables intact.

DROP TRIGGER IF EXISTS tu_orders_create_tasks_after_payment ON public.tu_orders;
DROP FUNCTION IF EXISTS public.create_tu_tasks_after_payment();

DROP TABLE IF EXISTS public.tu_expenses CASCADE;
DROP TABLE IF EXISTS public.tu_order_costs CASCADE;
DROP TABLE IF EXISTS public.tu_task_comments CASCADE;
DROP TABLE IF EXISTS public.tu_task_status_history CASCADE;
DROP TABLE IF EXISTS public.tu_task_handoffs CASCADE;
DROP TABLE IF EXISTS public.tu_task_stages CASCADE;
DROP TABLE IF EXISTS public.tu_tasks CASCADE;
DROP TABLE IF EXISTS public.tu_order_payments CASCADE;
DROP TABLE IF EXISTS public.tu_order_items CASCADE;
DROP TABLE IF EXISTS public.tu_orders CASCADE;
DROP TABLE IF EXISTS public.tu_services CASCADE;
DROP TABLE IF EXISTS public.tu_customers CASCADE;
DROP TABLE IF EXISTS public.tu_staff_profiles CASCADE;

DROP SEQUENCE IF EXISTS public.tu_customer_code_seq;
DROP SEQUENCE IF EXISTS public.tu_service_code_seq;
DROP SEQUENCE IF EXISTS public.tu_order_code_seq;

DROP TABLE IF EXISTS public.cm_user_sectors CASCADE;
DROP TABLE IF EXISTS public.cm_business_sectors CASCADE;

