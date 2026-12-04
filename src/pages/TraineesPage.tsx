import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";
import FormDialog from "../components/TraineeFormDialog";
import { FileUp, Pencil, Trash, UserPlus } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { TraineesService } from "@/services/trainees.service";
import Pagination from "@/components/ui/pagination";
import ConfirmModal from "@/components/common/ConfirmModal";
import { AxiosError } from "axios";
import TableSkeleton from "@/components/TableSkeleton";
import { useAppSelector } from "@/store/hooks";
import { useDispatch } from "react-redux";
import { setTraineesPage, setTraineesSearch } from "@/store/traineesSlice";
import { TraineeTypeService } from "@/services/trainee-types.service";
import { roleChecker } from "@/lib/roleChecker";
import AddMultiTraineesForm from "@/components/AddMultiTraineesForm";
import TraineeName from "@/components/TraineeName";
import WorkplaceSelect from "@/components/WorkplaceSelect";
import { categoryForTraineeType } from "@/types";
import NoteFilterSelect from "@/components/NoteFilterSelect";
import { isNoteFilter, NoteFilter } from "@/lib/noteFlag";
import { Checkbox } from "@/components/ui/checkbox";

const arTypes = {
  attorney: "عضو نيابة",
  officer: "ضابط",
  employee: "موظف",
  other: "أخرى",
};

export default function TraineesPage() {
  const { search, page } = useAppSelector((state) => state.trainees);
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get("type");
  const typeId = searchParams.get("typeId");
  // workplace filter, kept in the url (?workplaceId=..&sub=0)
  const workplaceId = searchParams.get("workplaceId");
  const workplaceName = searchParams.get("workplaceName") || "";
  const includeSub = searchParams.get("sub") !== "0";
  const setWorkplaceFilter = (id: number | null, name: string, sub = includeSub) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) {
        next.set("workplaceId", String(id));
        next.set("workplaceName", name);
      } else {
        next.delete("workplaceId");
        next.delete("workplaceName");
      }
      if (sub) next.delete("sub");
      else next.set("sub", "0");
      return next;
    });
    dispatch(setTraineesPage(1));
  };
  // notes filter, kept in the url (?notes=deceased ...)
  const notesParam = searchParams.get("notes");
  const notesFilter: NoteFilter = isNoteFilter(notesParam) ? notesParam : "all";
  const setNotesFilter = (value: NoteFilter) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === "all") next.delete("notes");
      else next.set("notes", value);
      return next;
    });
    dispatch(setTraineesPage(1));
  };
  const { data: traineesTypes } = useQuery({
    queryKey: ["trainee-types"],
    queryFn: TraineeTypeService.getTraineeTypes,
  });
  const selectedType = traineesTypes?.find(
    (type) => type.id === parseInt(typeId || "0"),
  );

  const [searchText, setSearchText] = useState<string>(search);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: [
      "trainees",
      { page },
      { search },
      { type },
      { typeId },
      { workplaceId, includeSub },
      { notes: notesFilter },
    ],
    queryFn: () =>
      TraineesService.getTrainees(
        page,
        search,
        arTypes[type as keyof typeof arTypes] || undefined,
        typeId || undefined,
        10,
        workplaceId ? { workplaceId, includeSub } : undefined,
        notesFilter,
      ),
  });

  useEffect(() => {
    const timeout = setTimeout(() => {
      dispatch(setTraineesSearch(searchText));
      dispatch(setTraineesPage(1));
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchText]);

  return (
    <div className="container px-5 mx-auto py-10 rtl">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-3xl font-bold">
          قائمة المستهدفين {typeId ? "-" : ""} {selectedType?.name || ""}
        </h1>
        <div className="flex gap-2">
          {typeId && (
            <FormDialog title="إضافة متدرب جديد" type="add">
              <Button>
                <UserPlus />
                إضافة متدرب جديد
              </Button>
            </FormDialog>
          )}
          {typeId && roleChecker(user, "admin") && (
            <AddMultiTraineesForm typeId={typeId}>
              <Button variant="outline">
                <FileUp />
                رفع ملف مستهدفين
              </Button>
            </AddMultiTraineesForm>
          )}
        </div>
      </div>
      <div className="flex items-center mb-5">
        <Label htmlFor="search" className="ml-2">
          بحث:
        </Label>
        <Input
          id="search"
          type="text"
          placeholder="ابحث عن متدرب..."
          value={searchText}
          // onFocus={() => setPage(1)}
          onChange={(e) => setSearchText(e.target.value)}
          className="max-w-sm m-4"
        />
        <NoteFilterSelect
          value={notesFilter}
          onChange={setNotesFilter}
          className="ml-4"
        />
        <Label className="ml-2 whitespace-nowrap">جهة العمل:</Label>
        <div className="w-72">
          <WorkplaceSelect
            value={{
              workplaceId: workplaceId ? Number(workplaceId) : null,
              name: workplaceName,
            }}
            onChange={(v) => setWorkplaceFilter(v.workplaceId, v.name)}
            placeholder="كل جهات العمل"
            category={categoryForTraineeType(selectedType)}
          />
        </div>
        {workplaceId && (
          <label className="flex items-center gap-1 text-sm whitespace-nowrap ms-3">
            <Checkbox
              checked={includeSub}
              onCheckedChange={(c) =>
                setWorkplaceFilter(Number(workplaceId), workplaceName, !!c)
              }
            />
            مع الجهات الفرعية
          </label>
        )}
        {data && (
          <span className="ms-auto text-sm text-muted-foreground">
            العدد: {data.totalCount}
          </span>
        )}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center">المعرف</TableHead>
            <TableHead className="text-center">الاسم</TableHead>
            <TableHead className="text-center">رقم الهاتف</TableHead>
            <TableHead className="text-center">العنوان</TableHead>
            <TableHead className="text-center">جهة العمل</TableHead>
            <TableHead className="text-center">النوع</TableHead>
            {selectedType?.hasPayGrade && (
              <TableHead className="text-center">الدرجة القضائية</TableHead>
            )}
            <TableHead className="text-center">ملاحظة</TableHead>
            <TableHead className="text-center">الإجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableSkeleton columns={8} />
          ) : (
            data?.data.map((trainee) => (
              <TableRow key={trainee.id}>
                <TableCell className="font-medium text-center">
                  {trainee.id}
                </TableCell>
                <TableCell className="text-center">
                  {trainee.name ? (
                    <TraineeName trainee={trainee} />
                  ) : (
                    <span className="text-muted">//</span>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  {trainee.phone || <span className="text-muted">//</span>}
                </TableCell>
                <TableCell className="text-center">
                  {trainee.address || <span className="text-muted">//</span>}
                </TableCell>
                <TableCell className="text-center">
                  {trainee.employer || <span className="text-muted">//</span>}
                </TableCell>
                <TableCell className="text-center">
                  {trainee.traineeType?.name || (
                    <span className="text-muted">//</span>
                  )}
                </TableCell>
                {selectedType?.hasPayGrade && (
                  <TableCell className="text-center">
                    {trainee.payGrade || <span className="text-muted">//</span>}
                  </TableCell>
                )}
                <TableCell>{trainee.notes}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <ConfirmModal
                      title="هل انت متاكد من حذف هذا المتدرب؟"
                      mutationKey={["delete-trainee", { id: trainee.id }]}
                      mutationFn={() =>
                        TraineesService.deleteTrainee(trainee.id)
                      }
                      onSuccess={() => {
                        toast.success("تم حذف المتدرب بنجاح");
                        queryClient.invalidateQueries({
                          queryKey: [
                            "trainees",
                            { page },
                            { search },
                            { type },
                            { typeId },
                          ],
                        });
                      }}
                      onError={(e) => {
                        let message = "حدث خطأ أثناء حذف المتدرب";
                        if (e instanceof AxiosError) {
                          message = e.response?.data?.message || message;
                        }
                        toast.error(message);
                      }}
                    >
                      <Button size="sm" variant="destructive">
                        <Trash />
                      </Button>
                    </ConfirmModal>
                    <FormDialog
                      type="edit"
                      title={`تعديل المتدرب "${trainee.name}"`}
                      trainee={trainee}
                    >
                      <Button
                        size="sm"
                        variant={"secondary"}
                        className="hover:bg-primary hover:text-primary-foreground"
                      >
                        <Pencil />
                      </Button>
                    </FormDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <div>
        {data && (
          <Pagination
            page={page}
            lastPage={data?.lastPage}
            setPage={(p) => dispatch(setTraineesPage(p))}
            totalCount={data.totalCount}
          />
        )}
      </div>
    </div>
  );
}
